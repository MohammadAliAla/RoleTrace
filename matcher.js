const RoleTrace = (() => {
  // Structured definitions allow case-sensitive acronyms, version suffixes,
  // and negative lookaheads to stop ordinary English words from false-matching.
  const DEFAULT_SKILLS = [
    { name: "Python", aliases: [{ text: "Python", allowVersion: true }] },
    { name: "Java", aliases: [{ text: "Java", allowVersion: true }] },
    { name: "JavaScript", aliases: ["JavaScript", "JS"] },
    {
      name: "TypeScript",
      aliases: [
        "TypeScript",
        { text: "TS", caseSensitive: true, notFollowedBy: "/SCI\\b" }
      ]
    },
    { name: "C++", aliases: [{ text: "C++", allowVersion: true }] },
    { name: "C#", aliases: ["C#"] },
    {
      name: ".NET",
      aliases: [
        { text: ".NET", caseSensitive: true },
        "ASP.NET",
        "ASP.NET Core",
        "dotnet"
      ]
    },
    {
      name: "Node.js",
      aliases: ["Node.js", "NodeJS", { text: "Node", allowVersion: true }]
    },
    { name: "React", aliases: [{ text: "React", allowVersion: true }, "React.js", "ReactJS"] },
    { name: "Angular", aliases: [{ text: "Angular", allowVersion: true }, "AngularJS"] },
    { name: "Vue", aliases: [{ text: "Vue", allowVersion: true }, "Vue.js", "VueJS"] },
    { name: "HTML", aliases: ["HTML", "HTML5"] },
    { name: "CSS", aliases: ["CSS", "CSS3"] },
    { name: "Rust", aliases: ["Rust"] },
    {
      name: "Golang",
      aliases: [
        "Golang",
        {
          text: "Go",
          caseSensitive: true,
          notFollowedBy:
            "\\s+(?:to|above|beyond|through|from|into|back|on|out|up|down|for|with|about|after|along|around|away|by|in|off|over|under)\\b"
        }
      ]
    },
    { name: "Swift", aliases: [{ text: "Swift", caseSensitive: true, allowVersion: true }, "SwiftUI"] },
    { name: "Kotlin", aliases: [{ text: "Kotlin", allowVersion: true }] },
    { name: "Spring Boot", aliases: ["Spring Boot"] },
    { name: "Django", aliases: [{ text: "Django", allowVersion: true }] },
    { name: "FastAPI", aliases: ["FastAPI"] },
    { name: "Flask", aliases: ["Flask"] },
    {
      name: "REST",
      aliases: [{ text: "REST", caseSensitive: true }, "RESTful", "REST API", "REST APIs"]
    },
    { name: "GraphQL", aliases: ["GraphQL"] },
    { name: "SQL", aliases: ["SQL", "Structured Query Language"] },
    { name: "PostgreSQL", aliases: [{ text: "PostgreSQL", allowVersion: true }, "Postgres"] },
    { name: "MySQL", aliases: [{ text: "MySQL", allowVersion: true }] },
    { name: "NoSQL", aliases: ["NoSQL"] },
    { name: "MongoDB", aliases: ["MongoDB"] },
    { name: "Redis", aliases: ["Redis"] },
    { name: "Kafka", aliases: ["Kafka", "Apache Kafka"] },
    { name: "Apache Spark", aliases: ["Apache Spark", "PySpark"] },
    { name: "Airflow", aliases: ["Airflow", "Apache Airflow"] },
    { name: "ETL", aliases: ["ETL"] },
    { name: "AWS", aliases: ["AWS", "Amazon Web Services"] },
    { name: "Azure", aliases: ["Azure", "Microsoft Azure"] },
    { name: "Google Cloud", aliases: ["Google Cloud", "GCP"] },
    { name: "Docker", aliases: ["Docker"] },
    { name: "Kubernetes", aliases: ["Kubernetes", "K8s"] },
    { name: "Terraform", aliases: ["Terraform"] },
    { name: "Git", aliases: ["Git"] },
    { name: "GitHub Actions", aliases: ["GitHub Actions"] },
    { name: "CI/CD", aliases: ["CI/CD", "CI-CD"] },
    { name: "Linux", aliases: ["Linux"] },
    { name: "Machine learning", aliases: ["Machine learning", { text: "ML", caseSensitive: true }] },
    { name: "Deep learning", aliases: ["Deep learning"] },
    { name: "Natural language processing", aliases: ["Natural language processing", "NLP"] },
    {
      name: "Large language models",
      aliases: ["Large language models", "LLMs", "LLM", "large language model"]
    },
    { name: "PyTorch", aliases: ["PyTorch"] },
    { name: "TensorFlow", aliases: ["TensorFlow"] },
    { name: "scikit-learn", aliases: ["scikit-learn", "sklearn"] },
    { name: "pandas", aliases: ["pandas"] },
    { name: "NumPy", aliases: ["NumPy"] },
    { name: "Data analysis", aliases: ["Data analysis", "Data analytics"] },
    { name: "Data visualization", aliases: ["Data visualization", "Data visualisation"] },
    {
      name: "Excel",
      aliases: [{ text: "Excel", caseSensitive: true }, "Microsoft Excel", "MS Excel"]
    },
    { name: "Power BI", aliases: ["Power BI", "PowerBI"] },
    { name: "Tableau", aliases: ["Tableau"] },
    { name: "A/B testing", aliases: ["A/B testing", "AB testing"] },
    { name: "Statistics", aliases: ["Statistics"] },
    { name: "Figma", aliases: ["Figma"] },
    { name: "UX research", aliases: ["UX research", "User research"] },
    { name: "Project management", aliases: ["Project management"] },
    { name: "Product management", aliases: ["Product management"] },
    { name: "Agile", aliases: ["Agile"] },
    { name: "Scrum", aliases: ["Scrum"] },
    { name: "Jira", aliases: ["Jira"] },
    { name: "Technical writing", aliases: ["Technical writing"] },
    { name: "Communication", aliases: ["Communication"] },
    { name: "Leadership", aliases: ["Leadership"] },
    { name: "Teamwork", aliases: ["Teamwork"] },
    { name: "Mentoring", aliases: ["Mentoring"] },
    { name: "Customer service", aliases: ["Customer service"] },
    { name: "Salesforce", aliases: ["Salesforce"] },
    { name: "CRM", aliases: ["CRM"] },
    { name: "SEO", aliases: ["SEO", "Search engine optimization"] },
    { name: "Content marketing", aliases: ["Content marketing"] },
    { name: "Google Analytics", aliases: ["Google Analytics"] },
    { name: "Copywriting", aliases: ["Copywriting"] },
    { name: "Budgeting", aliases: ["Budgeting"] },
    { name: "Forecasting", aliases: ["Forecasting"] }
  ];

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

    // Block preceding word. (e.g. Node.js -> JS, matcher.js -> JS) and word- (e.g. non-SQL)
    const lead = alias.text.startsWith(".")
      ? "(?<![\\w+#])"
      : "(?<![\\w+#])(?<!\\w\\.)(?<!\\w-)";

    let trail = "(?![\\w+#])";
    if (alias.notFollowedBy) trail += "(?!" + alias.notFollowedBy + ")";

    const flags = alias.caseSensitive ? "g" : "gi";
    return new RegExp(lead + "(?:" + pattern + ")" + trail, flags);
  }

  function splitSegments(text) {
    // Rejoin hyphenated and soft PDF line wraps without merging bullets or headers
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
      catalog.push({ name: def.name, aliases });
      for (const a of aliases) {
        const key = (typeof a === "string" ? a : a.text).toLowerCase();
        aliasIndex.set(key, idx);
      }
    }

    for (const rawEntry of normalizeExtra(extra)) {
      if (typeof rawEntry !== "string") continue;
      const parts = rawEntry.split("|").map(s => s.trim()).filter(Boolean);
      if (!parts.length) continue;

      // If any alias matches an existing skill, merge new aliases into it instead of skipping or duplicating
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
        catalog.push({ name: parts[0], aliases: [] });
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

    for (const entry of catalog) {
      const regexes = entry.aliases.map(compileAlias);
      const requirementMatches = matchSegments(requirementSegments, regexes);
      if (!requirementMatches.length) continue;

      const evidenceMatches = matchSegments(evidenceSegments, regexes);
      const bestEvidence =
        evidenceMatches.find(m => !isKeywordListLine(m.text)) || evidenceMatches[0] || null;

      rows.push({
        skill: entry.name,
        priority: classifyPriority(requirementMatches),
        requirement: requirementMatches[0].text,
        requirementMatches,
        evidence: bestEvidence ? bestEvidence.text : null,
        evidenceMatches
      });
    }

    return {
      found: rows.filter(row => row.evidence).length,
      total: rows.length,
      rows
    };
  }

  return { analyze, skills: DEFAULT_SKILLS };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = RoleTrace;
} else if (typeof globalThis !== "undefined") {
  globalThis.RoleTrace = RoleTrace;
  globalThis.analyze = RoleTrace.analyze;
}