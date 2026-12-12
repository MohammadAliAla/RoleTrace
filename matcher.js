const builtInSkills = [
  "Python", "Java", "JavaScript|JS", "TypeScript|TS", "C++", "C#", ".NET",
  "Node.js|NodeJS", "React|React.js|ReactJS", "Angular", "Vue|Vue.js",
  "HTML|HTML5", "CSS|CSS3", "Rust", "Golang", "Swift", "Kotlin",
  "Spring Boot", "Django", "FastAPI", "Flask", "REST|RESTful", "GraphQL",
  "SQL|Structured Query Language", "PostgreSQL|Postgres", "MySQL", "NoSQL",
  "MongoDB", "Redis", "Kafka", "Apache Spark|PySpark", "Airflow", "ETL",
  "AWS|Amazon Web Services", "Azure", "Google Cloud|GCP", "Docker",
  "Kubernetes|K8s", "Terraform", "Git", "GitHub Actions", "CI/CD", "Linux",
  "Machine learning|ML", "Deep learning", "Natural language processing|NLP",
  "Large language models|LLMs|LLM|large language model", "PyTorch", "TensorFlow",
  "scikit-learn|sklearn", "pandas", "NumPy", "Data analysis|Data analytics",
  "Data visualization|Data visualisation", "Excel", "Power BI|PowerBI", "Tableau",
  "A/B testing|AB testing", "Statistics", "Figma", "UX research|User research",
  "Project management", "Product management", "Agile", "Scrum", "Jira",
  "Technical writing", "Communication", "Leadership", "Teamwork", "Mentoring",
  "Customer service", "Salesforce", "CRM", "SEO|Search engine optimization",
  "Content marketing", "Google Analytics", "Copywriting", "Budgeting", "Forecasting"
];

function splitAliases(entry) {
  return entry.split("|").map(alias => alias.trim()).filter(Boolean);
}

function skillGroups(customEntries) {
  const aliasesByName = new Map();
  const groups = [];

  for (const entry of [...builtInSkills, ...customEntries]) {
    const aliases = splitAliases(entry);
    if (!aliases.length) continue;

    const name = aliases[0];
    const existing = aliasesByName.get(name.toLowerCase());
    const group = existing || {name, aliases: []};
    if (!existing) groups.push(group);

    // Keep a phrase attached to the first skill that claims it.
    for (const alias of aliases) {
      const key = alias.toLowerCase();
      if (aliasesByName.has(key)) continue;
      aliasesByName.set(key, group);
      group.aliases.push(alias);
    }
  }
  return groups;
}

function skillPattern(aliases) {
  const terms = aliases.map(alias => alias
    .replace(/[.*+?^$(){}|[\]\\]/g, "\\$&")
    .replace(/ +/g, "[\\s\\u2010\\u2011-]+"));
  return new RegExp("(?<![\\w+#])(?:" + terms.join("|") + ")(?![\\w+#])", "i");
}

function splitPassages(text) {
  return text.split(/\r?\n|(?<=[.!?])\s+/).map(line => line.trim()).filter(Boolean);
}

function jobPassages(job) {
  let section = "Unmarked";
  const passages = [];
  for (const line of job.split(/\r?\n/)) {
    const text = line.trim().replace(/^[-*•#]+\s*/, "");
    const heading = text.match(/^(required|must[- ]have|minimum|preferred|optional|nice[- ]to[- ]have)(?: skills| qualifications| requirements)?\s*(?::\s*|$)/i);
    if (heading) {
      section = /^(required|must|minimum)/i.test(heading[1]) ? "Required" : "Preferred";
    }
    const body = heading ? text.slice(heading[0].length) : text;
    for (const quote of splitPassages(body)) {
      passages.push({quote, section});
    }
  }
  return passages;
}

function analyze(resume, job, extra = [], rule = "all") {
  if (!resume.trim() || !job.trim()) {
    throw new Error("Paste your résumé and the job description first.");
  }
  const resumePassages = splitPassages(resume);
  const requirements = jobPassages(job);
  const rows = [];
  let found = 0, earned = 0, possible = 0;

  for (const {name, aliases} of skillGroups(extra)) {
    const pattern = skillPattern(aliases);
    const matches = requirements.filter(item => pattern.test(item.quote));
    const match = matches.find(item => item.section === "Required") || matches[0];
    if (!match || (rule === "required" && match.section !== "Required")) continue;

    const weight = rule === "weighted" && match.section === "Required" ? 2 : 1;
    const evidence = resumePassages.find(passage => pattern.test(passage)) || null;
    possible += weight;
    if (evidence) {
      found++;
      earned += weight;
    }
    rows.push({skill: name, requirement: match.quote, section: match.section, evidence});
  }
  return {found, total: rows.length, rows, earned, possible, score: possible ? earned / possible : null};
}

function rankRoles(resume, roles, extra, rule) {
  return roles.map(role => ({role, result: analyze(resume, role.job, extra, rule)}))
    .filter(item => item.result.score !== null)
    .sort((a, b) => b.result.score - a.result.score || b.result.found - a.result.found);
}

if (typeof module !== "undefined") module.exports = {analyze, rankRoles};
