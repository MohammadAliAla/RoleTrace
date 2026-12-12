const RoleTrace = (() => {
  const DEFAULT_SKILLS =
    typeof module !== "undefined" && module.exports
      ? require("./skills.js")
      : (typeof globalThis !== "undefined" && globalThis.ROLETRACE_SKILLS) || [];

  const ABBREV_RE =
    /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Inc|Ltd|Corp|Co|vs|etc|e\.g|i\.e|U\.S|U\.K|B\.S|M\.S|B\.A|M\.A|Ph\.D|No)\./gi;

  const PREFERRED_RE =
    /\b(?:preferred|nice[- ]to[- ]have|bonus|plus|optional|desired|ideally)\b/i;

  const REQUIRED_RE =
    /\b(?:required|must|mandatory|essential|minimum)\b/i;

  const SKILL_LIST_PREFIX_RE =
    /^(?:technical\s+)?(?:skills|tools|technologies|tech\s+stack|stack|proficiencies|languages)\s*:/i;

  function escapeRegex(text) {
    return text.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  }

  function compileAlias(spec) {
    const alias = typeof spec === "string" ? { text: spec } : spec;
    let pattern = escapeRegex(alias.text).replace(/(?<=[\w+#])[\s-]+(?=[\w+#])/g, "[\\s-]+");
    if (alias.allowVersion) pattern += "(?:\\d+(?:\\.\\d+)*)?";

    const lead = alias.text.startsWith(".")
      ? "(?<![\\w+#])"
      : "(?<![\\w+#])(?<!\\w\\.)(?<!\\w-)";

    let trail = "(?![\\w+#])";
    if (alias.notFollowedBy) trail += "(?!" + alias.notFollowedBy + ")";

    const flags = alias.caseSensitive ? "g" : "gi";
    return new RegExp(lead + "(?:" + pattern + ")" + trail, flags);
  }

  function splitSegments(text) {
    const normalized = text
      .replace(/([A-Za-z])-\r?\n(?=[a-z])/g, "$1")
      .replace(/([A-Za-z,])\r?\n(?=[a-z])/g, "$1 ");

    const shielded = normalized.replace(ABBREV_RE, m => m.replace(/\./g, "\u0000"));
    return shielded
      .split(/\r?\n|(?<=[.!?])\s+/)
      .map(s => s.replace(/\u0000/g, ".").trim())
      .filter(Boolean);
  }

  function normalizeExtra(extra) {
    if (!extra) return [];
    if (typeof extra === "string") return extra.split(",");
    if (Array.isArray(extra)) return extra;
    throw new TypeError("Extra skills must be an array or comma-separated string.");
  }

  function buildCatalog(extra) {
    const catalog = [];
    const aliasIndex = new Map();

    for (const def of DEFAULT_SKILLS) {
      const idx = catalog.length;
      const aliases = [...def.aliases];
      catalog.push({ name: def.name, category: def.category || "General", aliases });
      for (const a of aliases) {
        const key = (typeof a === "string" ? a : a.text).toLowerCase();
        aliasIndex.set(key, idx);
      }
    }

    for (const rawEntry of normalizeExtra(extra)) {
      if (typeof rawEntry !== "string") continue;
      const parts = rawEntry.split("|").map(s => s.trim()).filter(Boolean);
      if (!parts.length) continue;

      let targetIdx = -1;
      for (const part of parts) {
        const existing = aliasIndex.get(part.toLowerCase());
        if (existing !== undefined) {
          targetIdx = existing;
          break;
        }
      }

      if (targetIdx === -1) {
        targetIdx = catalog.length;
        catalog.push({ name: parts[0], category: "Custom", aliases: [] });
      }

      for (const part of parts) {
        const key = part.toLowerCase();
        if (!aliasIndex.has(key)) {
          catalog[targetIdx].aliases.push(part);
          aliasIndex.set(key, targetIdx);
        }
      }
    }

    return catalog;
  }

  function findSpans(line, regexes) {
    const raw = [];
    for (const rx of regexes) {
      for (const match of line.matchAll(rx)) {
        raw.push([match.index, match.index + match[0].length]);
      }
    }
    if (!raw.length) return [];
    raw.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [raw[0]];
    for (let i = 1; i < raw.length; i++) {
      const prev = merged[merged.length - 1];
      if (raw[i][0] <= prev[1]) prev[1] = Math.max(prev[1], raw[i][1]);
      else merged.push(raw[i]);
    }
    return merged;
  }

  function matchSegments(segments, regexes) {
    const matches = [];
    for (const text of segments) {
      const spans = findSpans(text, regexes);
      if (spans.length) matches.push({ text, spans });
    }
    return matches;
  }

  function extractMatchedTerms(matches) {
    const seen = new Set();
    const terms = [];
    for (const m of matches) {
      for (const [start, end] of m.spans) {
        const term = m.text.slice(start, end);
        const key = term.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          terms.push(term);
        }
      }
    }
    return terms;
  }

  function isKeywordListLine(line) {
    if (SKILL_LIST_PREFIX_RE.test(line)) return true;
    const separators = (line.match(/[,|•·]/g) || []).length;
    return separators >= 3 && !/[.!?]$/.test(line);
  }

  function classifyPriority(requirementMatches) {
    const allPreferred = requirementMatches.every(
      m => PREFERRED_RE.test(m.text) && !REQUIRED_RE.test(m.text)
    );
    return allPreferred ? "preferred" : "standard";
  }

  function buildReadiness(rows) {
    const standard = rows.filter(r => r.priority === "standard");
    const preferred = rows.filter(r => r.priority === "preferred");
    const requiredFound = standard.filter(r => r.evidence).length;
    const requiredTotal = standard.length;
    const preferredFound = preferred.filter(r => r.evidence).length;
    const preferredTotal = preferred.length;

    if (!rows.length) {
      return {
        level: "none",
        label: "No recognized skills found in the job posting",
        requiredFound: 0,
        requiredTotal: 0,
        preferredFound: 0,
        preferredTotal: 0,
        coveragePct: 0
      };
    }

    const baseFound = requiredTotal ? requiredFound : preferredFound;
    const baseTotal = requiredTotal ? requiredTotal : preferredTotal;
    const coveragePct = Math.round((baseFound / baseTotal) * 100);

    let level = "low";
    let label = "Major keyword gaps — review missing requirements carefully";
    if (coveragePct >= 80) {
      level = "strong";
      label = "Strong keyword alignment";
    } else if (coveragePct >= 50) {
      level = "partial";
      label = "Partial alignment — tailor missing mentions before applying";
    }

    return {
      level,
      label,
      requiredFound,
      requiredTotal,
      preferredFound,
      preferredTotal,
      coveragePct
    };
  }

  function extractResumeSkills(resume, extra = []) {
    if (typeof resume !== "string" || !resume.trim()) {
      throw new Error("Enter a résumé first.");
    }
    const evidenceSegments = splitSegments(resume);
    const catalog = buildCatalog(extra);
    const detected = [];

    for (const entry of catalog) {
      const regexes = entry.aliases.map(compileAlias);
      const evidenceMatches = matchSegments(evidenceSegments, regexes);
      if (!evidenceMatches.length) continue;

      const best = evidenceMatches.find(m => !isKeywordListLine(m.text)) || evidenceMatches[0];
      detected.push({
        skill: entry.name,
        category: entry.category,
        matchedTerms: extractMatchedTerms(evidenceMatches),
        evidence: best.text,
        evidenceMatches
      });
    }

    return { count: detected.length, skills: detected };
  }

  function analyze(resume, job, extra = []) {
    if (typeof resume !== "string" || typeof job !== "string") {
      throw new TypeError("Enter both documents first.");
    }
    if (!resume.trim() || !job.trim()) {
      throw new Error("Enter both documents first.");
    }

    const evidenceSegments = splitSegments(resume);
    const requirementSegments = splitSegments(job);
    const catalog = buildCatalog(extra);
    const rows = [];
    const resumeOnly = [];

    for (const entry of catalog) {
      const regexes = entry.aliases.map(compileAlias);
      const requirementMatches = matchSegments(requirementSegments, regexes);
      const evidenceMatches = matchSegments(evidenceSegments, regexes);

      if (requirementMatches.length) {
        const bestEvidence =
          evidenceMatches.find(m => !isKeywordListLine(m.text)) || evidenceMatches[0] || null;

        rows.push({
          skill: entry.name,
          category: entry.category,
          priority: classifyPriority(requirementMatches),
          jobTerms: extractMatchedTerms(requirementMatches),
          matchedTerms: extractMatchedTerms(evidenceMatches),
          requirement: requirementMatches[0].text,
          requirementMatches,
          evidence: bestEvidence ? bestEvidence.text : null,
          evidenceMatches
        });
      } else if (evidenceMatches.length) {
        const bestEvidence =
          evidenceMatches.find(m => !isKeywordListLine(m.text)) || evidenceMatches[0];
        resumeOnly.push({
          skill: entry.name,
          category: entry.category,
          matchedTerms: extractMatchedTerms(evidenceMatches),
          evidence: bestEvidence.text,
          evidenceMatches
        });
      }
    }

    return {
      found: rows.filter(row => row.evidence).length,
      total: rows.length,
      rows,
      resumeOnly,
      readiness: buildReadiness(rows)
    };
  }

  return { analyze, extractResumeSkills, skills: DEFAULT_SKILLS };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = RoleTrace;
} else if (typeof globalThis !== "undefined") {
  globalThis.RoleTrace = RoleTrace;
  globalThis.analyze = RoleTrace.analyze;
  globalThis.extractResumeSkills = RoleTrace.extractResumeSkills;
}