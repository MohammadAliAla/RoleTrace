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

  const SUGGEST_TOKEN_RE =
    /(?<![A-Za-z0-9_+#.-])([A-Za-z][A-Za-z0-9_+#./&-]{1,28})(?![A-Za-z0-9_+#])/g;

  const SKIP_EXT_RE =
    /\.(?:com|org|io|net|gov|edu|co|ai|dev|pdf|docx|doc|txt|md|csv|png|jpg|jpeg|svg|zip)$/i;

  const SUGGEST_STOPWORDS = new Set([
    "a","an","the","and","or","but","for","nor","on","at","to","from","by","with","of","in","into","as","is","are","was","were","be","been","being",
    "we","you","they","our","your","their","this","that","these","those","it","its","who","what","where","when","why","how","all","any","both","each",
    "more","most","other","some","such","only","own","same","so","than","too","very","can","will","just","should","now","not","no","yes",
    "about","above","across","after","again","against","along","also","among","around","based","before","behind","below","between","beyond","during",
    "including","include","includes","within","without","through","throughout","under","over","well","while","using","used","use",
    "experience","experiences","team","teams","work","working","worked","role","roles","position","positions","company","companies","organization",
    "strong","ability","skill","skills","required","requirements","requirement","preferred","qualifications","qualification","responsibilities","responsibility",
    "benefits","benefit","salary","compensation","equity","remote","hybrid","onsite","full","part","time","contract","permanent",
    "senior","junior","mid","staff","lead","leading","principal","associate","assistant","intern","internship","entry","level",
    "engineer","engineers","engineering","developer","developers","development","manager","managers","management","analyst","analysts","specialist",
    "specialists","architect","architects","architecture","designer","designers","director","head","consultant","coordinator","executive","officer",
    "scientist","researcher","bachelor","bachelors","master","masters","degree","degrees","computer","science","university","college","education",
    "certified","certification","certifications","equivalent","year","years","month","months","day","days","week","weeks","plus","bonus","nice",
    "must","have","has","had","hands","deep","solid","proven","track","record","excellent","great","good","high","highly","fast","paced","modern",
    "global","world","class","best","practice","practices","build","building","built","design","designing","develop","developing","maintain",
    "maintaining","create","creating","support","supporting","manage","managing","collaborate","collaborating","deliver","delivering","drive",
    "driving","ensure","ensuring","own","owning","partner","partnering","help","helping","make","making","improve","improving","optimize",
    "optimizing","implement","implementing","deploy","deploying","write","writing","test","testing","review","reviewing","scale","scaling",
    "solve","solving","understand","understanding","learn","learning","grow","growing","join","joining","looking","seeking","apply","applying",
    "equal","opportunity","employer","employment","applicant","applicants","candidate","candidates","customer","customers","client","clients",
    "user","users","product","products","service","services","system","systems","solution","solutions","platform","platforms","tool","tools",
    "technology","technologies","technical","software","hardware","data","business","digital","cloud","web","mobile","backend","frontend","fullstack",
    "stack","core","internal","external","cross","functional","end","production","enterprise","startup","mission","vision","values","culture",
    "impact","growth","performance","quality","security","reliability","scalability","efficiency","innovation","strategy","operations","process",
    "processes","project","projects","program","programs","code","codebase","feature","features","issue","issues","problem","problems","report",
    "reports","reporting","analysis","analytics","insights","metrics","goals","targets","outcomes","results","standards","guidelines","workflows",
    "workflow","pipelines","pipeline","models","model","infrastructure","environment","environments","application","applications","apps","app",
    "api","apis","database","databases","server","servers","network","networks","interface","interfaces","components","component","frameworks",
    "framework","libraries","library","languages","language","english","written","verbal","communication","interpersonal","detail","oriented",
    "self","motivated","proactive","passionate","curious","flexible","independent","collaborative","dynamic","innovative",
    "monday","tuesday","wednesday","thursday","friday","saturday","sunday",
    "january","february","march","april","may","june","july","august","september","october","november","december",
    "united","states","america","american","europe","european","north","south","east","west","london","york","francisco","seattle","austin",
    "boston","chicago","berlin","toronto","canada","germany","uk","usa","us","eu",
    "ceo","cto","cfo","coo","vp","svp","evp","hr","pr","pm","am","est","pst","cst","mst","utc","gmt","pdf","url","faq","tbd","asap","fyi",
    "eod","eeo","eoe","ada","fmla","pto","wfh","b2b","b2c","saas","ai","it","cs","bs","ba","ms","ma","mba","phd","jd","md","llc","inc","ltd",
    "corp","co","na","ok","tv","id","q1","q2","q3","q4","h1","h2",
    "job","description","overview","summary","here","there","please","note","optional","ideal","ideally","minimum","basic","advanced","expert",
    "proficient","proficiency","familiar","familiarity","knowledge","background","expertise","exposure"
  ]);

  // Cleans PDF ligatures (ﬁ -> fi, ﬂ -> fl), soft hyphens, zero-width chars, NBSPs, and dashes
  function normalizeText(text) {
    if (typeof text !== "string") return text;
    return text
      .normalize("NFKC")
      .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, "")
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ")
      .replace(/[\u2010\u2011\u2012]/g, "-")
      .replace(/(?<=\w)[\u2013\u2014](?=\w)/g, " — ")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"');
  }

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
    const cleaned = normalizeText(text);
    const normalized = cleaned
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
      aliasIndex.set(def.name.toLowerCase(), idx);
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

    return { catalog, aliasIndex };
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

  function matchSegments(segments, regexes, spanMap = null) {
    const matches = [];
    for (let i = 0; i < segments.length; i++) {
      const text = segments[i];
      const spans = findSpans(text, regexes);
      if (spans.length) {
        matches.push({ text, spans });
        if (spanMap) {
          if (!spanMap.has(i)) spanMap.set(i, []);
          spanMap.get(i).push(...spans);
        }
      }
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

  function isTechShape(tok) {
    if (/[a-z][A-Z]/.test(tok)) return true;
    if (/[./+#&]/.test(tok)) return true;
    if (
      /[A-Za-z]/.test(tok) &&
      /\d/.test(tok) &&
      !/^\d+(?:st|nd|rd|th|k|m|b|x|yr|yrs|hr|hrs|px|ms|s|gb|mb|tb)$/i.test(tok)
    ) {
      return true;
    }
    return false;
  }

  function isAcronym(tok) {
    return /^[A-Z]{2,6}(?:\d+)?$/.test(tok);
  }

  function overlapsAny(start, end, spans) {
    if (!spans) return false;
    for (const [s, e] of spans) {
      if (start < e && end > s) return true;
    }
    return false;
  }

  function collectSuggestedKeywords(segments, matchedSpanMap, aliasIndex, limit = 10) {
    const candidates = new Map();
    let order = 0;

    for (let segIdx = 0; segIdx < segments.length; segIdx++) {
      const seg = segments[segIdx];
      const coveredSpans = matchedSpanMap.get(segIdx);
      const inListLine = (seg.match(/,/g) || []).length >= 2 || /^[-•*]\s/.test(seg);
      let tokenIdx = 0;

      for (const match of seg.matchAll(SUGGEST_TOKEN_RE)) {
        const idx = tokenIdx++;
        const start = match.index;
        const end = start + match[1].length;
        if (overlapsAny(start, end, coveredSpans)) continue;

        const raw = match[1].replace(/^[.-/&]+|[.-/&]+$/g, "");
        if (raw.length < 2 || raw.length > 28) continue;

        const key = raw.toLowerCase();
        if (SUGGEST_STOPWORDS.has(key) || aliasIndex.has(key)) continue;
        if (/^[\d.,/-]+$/.test(raw) || raw.includes("@") || SKIP_EXT_RE.test(raw)) continue;

        const tech = isTechShape(raw);
        const acro = isAcronym(raw);
        const isCap = /^[A-Z]/.test(raw) && /[a-z]/.test(raw.slice(1));
        if (!tech && !acro && !isCap) continue;

        if (raw.includes("-")) {
          const parts = raw.split("-").filter(Boolean);
          if (parts.length && parts.every(p => SUGGEST_STOPWORDS.has(p.toLowerCase()))) continue;
        }

        const prefix = seg.slice(0, start).trimEnd();
        const midSentence = idx > 0 && !/[:\-•*]$/.test(prefix);

        let entry = candidates.get(key);
        if (!entry) {
          entry = {
            term: raw,
            count: 0,
            tech: false,
            acro: false,
            mid: false,
            list: false,
            sample: seg,
            order: order++
          };
          candidates.set(key, entry);
        }
        entry.count += 1;
        entry.tech = entry.tech || tech;
        entry.acro = entry.acro || acro;
        entry.mid = entry.mid || midSentence;
        entry.list = entry.list || inListLine;
        if (tech || acro) entry.term = raw;
      }
    }

    const ranked = [];
    for (const e of candidates.values()) {
      if (!e.tech && !e.acro && !e.mid && e.count < 2) continue;
      const score =
        (e.tech ? 4 : 0) +
        (e.acro ? 3 : 0) +
        e.count * 2 +
        (e.mid ? 1 : 0) +
        (e.list ? 1 : 0);
      ranked.push({ term: e.term, count: e.count, score, sample: e.sample, order: e.order });
    }

    ranked.sort((a, b) => b.score - a.score || b.count - a.count || a.order - b.order);
    return ranked.slice(0, limit).map(({ term, count, sample }) => ({ term, count, sample }));
  }

  function suggestExtraKeywords(job, extra = [], limit = 10) {
    if (typeof job !== "string" || !job.trim()) return [];
    const segments = splitSegments(job);
    const { catalog, aliasIndex } = buildCatalog(extra);
    const spanMap = new Map();

    for (const entry of catalog) {
      const regexes = entry.aliases.map(compileAlias);
      matchSegments(segments, regexes, spanMap);
    }

    return collectSuggestedKeywords(segments, spanMap, aliasIndex, limit);
  }

  function extractResumeSkills(resume, extra = []) {
    if (typeof resume !== "string" || !resume.trim()) {
      throw new Error("Enter a résumé first.");
    }
    const evidenceSegments = splitSegments(resume);
    const { catalog } = buildCatalog(extra);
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
    const { catalog, aliasIndex } = buildCatalog(extra);
    const rows = [];
    const resumeOnly = [];
    const jobSpanMap = new Map();

    for (const entry of catalog) {
      const regexes = entry.aliases.map(compileAlias);
      const requirementMatches = matchSegments(requirementSegments, regexes, jobSpanMap);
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

    const suggestedKeywords = collectSuggestedKeywords(requirementSegments, jobSpanMap, aliasIndex);

    return {
      found: rows.filter(row => row.evidence).length,
      total: rows.length,
      rows,
      resumeOnly,
      readiness: buildReadiness(rows),
      suggestedKeywords
    };
  }

  return {
    analyze,
    extractResumeSkills,
    suggestExtraKeywords,
    normalizeText,
    skills: DEFAULT_SKILLS
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = RoleTrace;
} else if (typeof globalThis !== "undefined") {
  globalThis.RoleTrace = RoleTrace;
  globalThis.analyze = RoleTrace.analyze;
  globalThis.extractResumeSkills = RoleTrace.extractResumeSkills;
  globalThis.suggestExtraKeywords = RoleTrace.suggestExtraKeywords;
}