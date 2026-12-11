const skills = [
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

function analyze(resume, job, extra = []) {
  if (!resume.trim() || !job.trim()) throw Error("Enter both documents first.");
  const lines = text => text.split(/\r?\n|(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  const evidence = lines(resume);
  const requirements = lines(job);
  const rows = [];
  const known = new Set();
  for (const entry of [...skills, ...extra]) {
    const aliases = entry.split("|").map(s => s.trim()).filter(Boolean);
    if (!aliases.length || known.has(aliases[0].toLowerCase())) continue;
    aliases.forEach(a => known.add(a.toLowerCase()));
    const terms = aliases.map(s => s.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&").replace(/ +/g, "[\\s-]+"));
    const regex = new RegExp("(?<![\\w+#])(?:" + terms.join("|") + ")(?![\\w+#])", "i");
    const requirement = requirements.find(line => regex.test(line));
    if (requirement) {
      const quote = evidence.find(line => regex.test(line));
      rows.push({skill: aliases[0], requirement, evidence: quote || null});
    }
  }
  return {found: rows.filter(row => row.evidence).length, total: rows.length, rows};
}

if (typeof module !== "undefined") module.exports = {analyze};
