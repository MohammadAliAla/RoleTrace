(() => {
  const PHRASE_MAP = {
    "Bash / Shell": "Bash",
    "Compliance & Privacy": "SOC 2 and GDPR",
    "KPI & OKR tracking": "KPIs and OKRs",
    "SEM / Paid Ads": "SEM and Google Ads",
    "Asana / Trello": "Asana",
    "ERP / SAP": "ERP and SAP",
    "OAuth / JWT": "OAuth2 and JWT",
    "Networking": "TCP/IP and DNS",
    "Adobe Creative Suite": "Photoshop and Illustrator"
  };

  const DEFAULT_ROLES = [
    {
      title: "Backend Engineer (Python)",
      category: "Engineering",
      aliases: ["python developer", "django developer", "api engineer", "server-side"],
      summary: "Builds APIs, databases, and server-side services with Python frameworks.",
      required: ["Python", "Django", "FastAPI", "PostgreSQL", "SQL", "REST", "Docker", "Git", "Unit testing"],
      preferred: ["Redis", "AWS", "Kubernetes", "CI/CD", "Microservices"],
      sampleResume:
        "Backend developer with 3 years of experience building Python and Django REST APIs backed by PostgreSQL and SQL. Containerized services with Docker, wrote unit tests, and managed releases with Git and Redis caching."
    },
    {
      title: "Frontend Engineer",
      category: "Engineering",
      aliases: ["ui developer", "react developer", "web developer"],
      summary: "Builds accessible, responsive browser interfaces and design-system components.",
      required: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Responsive design", "Accessibility", "Git", "REST"],
      preferred: ["Next.js", "Tailwind CSS", "Jest", "Playwright", "GraphQL"],
      sampleResume:
        "Built responsive web interfaces using HTML5, CSS3, JavaScript, TypeScript, and React. Integrated REST APIs, styled components with Tailwind CSS, wrote Jest tests, and improved WCAG accessibility."
    },
    {
      title: "Full-Stack Developer",
      category: "Engineering",
      aliases: ["fullstack", "software engineer", "web engineer", "mern"],
      summary: "Owns both frontend interfaces and backend APIs/databases end to end.",
      required: ["JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL", "SQL", "REST", "Docker", "Git"],
      preferred: ["Next.js", "AWS", "Redis", "CI/CD", "Automated testing"],
      sampleResume:
        "Delivered full-stack web apps in TypeScript, React, and Node.js with PostgreSQL databases and RESTful APIs. Deployed Docker containers to AWS using Git and automated CI/CD pipelines."
    },
    {
      title: "AI / Machine Learning Engineer",
      category: "AI & Data",
      aliases: ["ml engineer", "nlp engineer", "llm engineer", "deep learning"],
      summary: "Trains, evaluates, and deploys machine learning, NLP, and LLM systems.",
      required: ["Python", "Machine learning", "Deep learning", "PyTorch", "Natural language processing", "SQL", "Docker", "AWS"],
      preferred: ["Large language models", "RAG", "Kubernetes", "MLOps", "Hugging Face"],
      sampleResume:
        "Built Python machine learning and deep learning models in PyTorch for NLP classification. Deployed inference services on Amazon Web Services with Docker and Hugging Face Transformers."
    },
    {
      title: "Data Scientist",
      category: "AI & Data",
      aliases: ["applied scientist", "quantitative analyst", "ml scientist"],
      summary: "Combines statistics, experimentation, and ML to extract product insights.",
      required: ["Python", "SQL", "Statistics", "Machine learning", "scikit-learn", "pandas", "Data analysis", "Data visualization", "A/B testing"],
      preferred: ["PyTorch", "Jupyter", "Tableau", "Apache Spark", "AWS"],
      sampleResume:
        "Performed statistical analysis, A/B testing, and data visualization in Python using pandas, scikit-learn, and Jupyter Notebook. Queried SQL warehouses to deliver actionable data analysis."
    },
    {
      title: "Data Analyst",
      category: "AI & Data",
      aliases: ["business intelligence", "bi analyst", "reporting analyst"],
      summary: "Turns business data into dashboards, reports, and KPI insights.",
      required: ["SQL", "Excel", "Data analysis", "Data visualization", "Power BI", "Tableau", "Statistics", "Communication"],
      preferred: ["Python", "pandas", "A/B testing", "BigQuery", "Looker"],
      sampleResume:
        "Built executive Power BI and Tableau dashboards backed by SQL and Microsoft Excel models. Partnered with stakeholders through clear communication and statistical data analysis."
    },
    {
      title: "Data Engineer",
      category: "AI & Data",
      aliases: ["etl developer", "analytics engineer", "pipeline engineer"],
      summary: "Designs scalable data pipelines, warehouses, and batch/streaming infrastructure.",
      required: ["Python", "SQL", "ETL", "Airflow", "Apache Spark", "Data warehousing", "Data modeling", "AWS", "Docker"],
      preferred: ["Snowflake", "dbt", "Kafka", "Kubernetes", "Terraform"],
      sampleResume:
        "Engineered Python and SQL ETL pipelines orchestrated with Apache Airflow and PySpark. Modeled Snowflake data warehousing layers using dbt on AWS."
    },
    {
      title: "DevOps / Cloud Engineer",
      category: "Cloud & Security",
      aliases: ["sre", "site reliability", "platform engineer", "infrastructure"],
      summary: "Automates cloud infrastructure, deployments, scaling, and monitoring.",
      required: ["Linux", "Docker", "Kubernetes", "Terraform", "AWS", "CI/CD", "GitHub Actions", "Bash / Shell", "Networking"],
      preferred: ["Prometheus", "Grafana", "Ansible", "ArgoCD", "Python"],
      sampleResume:
        "Managed Linux infrastructure on AWS with Terraform, Docker, and Kubernetes. Automated CI/CD workflows in GitHub Actions with Bash scripting and monitored clusters via Prometheus and Grafana."
    },
    {
      title: "Cybersecurity Analyst",
      category: "Cloud & Security",
      aliases: ["security engineer", "soc analyst", "infosec", "appsec"],
      summary: "Monitors threats, hardens cloud/network systems, and manages compliance.",
      required: ["Cybersecurity", "Networking", "Linux", "SIEM", "IAM", "OWASP", "Risk management", "Compliance & Privacy"],
      preferred: ["Penetration testing", "Python", "AWS", "OAuth / JWT", "Bash / Shell"],
      sampleResume:
        "Investigated SIEM alerts on Linux environments, enforced IAM controls, and reviewed OWASP vulnerabilities. Supported SOC 2 and GDPR compliance alongside TCP/IP and DNS traffic analysis."
    },
    {
      title: "QA / Test Automation Engineer",
      category: "Cloud & Security",
      aliases: ["sdet", "quality assurance", "software tester"],
      summary: "Builds automated UI, API, and regression test suites inside CI pipelines.",
      required: ["Automated testing", "Unit testing", "Playwright", "Postman", "SQL", "Git", "CI/CD", "Agile", "Jira"],
      preferred: ["Pytest", "Cypress", "Selenium", "Python", "Docker"],
      sampleResume:
        "Built automated testing suites with Playwright and Pytest, validated REST endpoints in Postman, verified SQL data integrity, and tracked defects in Jira within Agile sprints."
    },
    {
      title: "Mobile Developer (Cross-Platform)",
      category: "Engineering",
      aliases: ["react native", "flutter", "ios developer", "android developer"],
      summary: "Ships iOS and Android mobile apps with shared component architectures.",
      required: ["React Native", "TypeScript", "JavaScript", "REST", "Git", "iOS", "Android", "Automated testing"],
      preferred: ["Flutter", "GraphQL", "Firebase", "CI/CD", "Accessibility"],
      sampleResume:
        "Shipped production iOS and Android apps in React Native and TypeScript connected to REST APIs and Firebase. Maintained Git workflows and automated testing."
    },
    {
      title: "Java / Spring Backend Engineer",
      category: "Engineering",
      aliases: ["java developer", "spring boot", "jvm engineer"],
      summary: "Develops enterprise microservices and distributed backends on the JVM.",
      required: ["Java", "Spring Boot", "SQL", "PostgreSQL", "REST", "Microservices", "Docker", "Git", "Unit testing"],
      preferred: ["Kafka", "Redis", "Kubernetes", "AWS", "CI/CD"],
      sampleResume:
        "Developed Java 17 and Spring Boot microservices using PostgreSQL, REST APIs, and Docker. Wrote unit tests and integrated Apache Kafka event streams."
    },
    {
      title: "UI/UX Product Designer",
      category: "Design & Product",
      aliases: ["ux designer", "ui designer", "interaction designer"],
      summary: "Researches user needs, prototypes flows, and maintains design systems.",
      required: ["Figma", "UI/UX design", "UX research", "Wireframing", "Design systems", "Accessibility", "Communication", "Teamwork"],
      preferred: ["HTML", "CSS", "Miro", "Agile", "A/B testing"],
      sampleResume:
        "Led UX research, wireframing, and UI/UX design in Figma. Built a WCAG-compliant design system and collaborated closely with engineers through clear communication and teamwork."
    },
    {
      title: "Product Manager",
      category: "Design & Product",
      aliases: ["pm", "technical product manager", "product owner"],
      summary: "Defines roadmaps, prioritizes backlogs, and aligns engineering and business goals.",
      required: ["Product management", "Agile", "Scrum", "Jira", "Stakeholder management", "Data analysis", "UX research", "KPI & OKR tracking", "Communication"],
      preferred: ["SQL", "A/B testing", "Figma", "Notion", "Market research"],
      sampleResume:
        "Owned product management roadmaps across Agile Scrum teams using Jira and Notion. Drove stakeholder management, UX research, KPIs and OKRs, and SQL-backed data analysis."
    },
    {
      title: "Project Manager",
      category: "Design & Product",
      aliases: ["program manager", "delivery manager", "scrum master"],
      summary: "Coordinates scope, budgets, timelines, and risk across cross-functional teams.",
      required: ["Project management", "Agile", "Scrum", "Budgeting", "Risk management", "Stakeholder management", "Jira", "Communication", "Leadership"],
      preferred: ["Asana / Trello", "Excel", "Forecasting", "KPI & OKR tracking"],
      sampleResume:
        "Delivered multi-team software launches using Agile, Scrum, and Jira. Managed project budgeting, risk management, stakeholder management, and Microsoft Excel forecasting."
    },
    {
      title: "Digital Marketing Specialist",
      category: "Marketing & Business",
      aliases: ["growth marketer", "seo specialist", "performance marketing"],
      summary: "Drives acquisition and retention across search, paid ads, content, and email.",
      required: ["SEO", "SEM / Paid Ads", "Google Analytics", "Content marketing", "Copywriting", "Email marketing", "Social media marketing", "KPI & OKR tracking"],
      preferred: ["A/B testing", "HubSpot", "Canva", "Market research", "Excel"],
      sampleResume:
        "Managed SEO, Google Ads, and content marketing campaigns tracked in GA4. Produced high-converting copywriting, Klaviyo email marketing flows, and A/B testing reports."
    },
    {
      title: "Financial Analyst",
      category: "Marketing & Business",
      aliases: ["fp&a", "finance analyst", "corporate finance"],
      summary: "Builds financial models, budgets, variance analyses, and executive forecasts.",
      required: ["Financial modeling", "Excel", "Budgeting", "Forecasting", "Accounting", "Data analysis", "Communication", "Stakeholder management"],
      preferred: ["SQL", "Power BI", "Tableau", "ERP / SAP", "Risk management"],
      sampleResume:
        "Built 3-statement financial modeling templates in Microsoft Excel for annual budgeting and forecasting. Automated variance data analysis in Power BI and supported GAAP accounting reviews."
    },
    {
      title: "Account Executive / B2B Sales",
      category: "Marketing & Business",
      aliases: ["sales executive", "saas sales", "account manager", "bdr"],
      summary: "Owns B2B pipeline generation, demos, contract negotiation, and renewals.",
      required: ["Business development", "Account management", "CRM", "Salesforce", "Negotiation", "Communication", "Stakeholder management"],
      preferred: ["HubSpot", "Forecasting", "Public speaking", "KPI & OKR tracking"],
      sampleResume:
        "Exceeded SaaS sales quotas through B2B business development, account management, and contract negotiation. Managed pipelines in Salesforce CRM with quarterly forecasting."
    }
  ];

  function buildSampleJob(role) {
    const req = role.required.map(s => PHRASE_MAP[s] || s).join(", ");
    const pref = role.preferred.map(s => PHRASE_MAP[s] || s).join(", ");
    return (
      "Role: " + role.title + "\n" +
      "Required skills: " + req + ".\n" +
      "Preferred skills: " + pref + " are a plus."
    );
  }

  function searchRoles(query = "", category = "All") {
    const q = String(query || "").trim().toLowerCase();
    return DEFAULT_ROLES.filter(role => {
      if (category && category !== "All" && role.category !== category) return false;
      if (!q) return true;
      const haystack = [
        role.title,
        role.category,
        role.summary,
        ...role.aliases,
        ...role.required,
        ...role.preferred
      ].join(" ").toLowerCase();
      return q.split(/\s+/).every(token => haystack.includes(token));
    });
  }

  const api = { roles: DEFAULT_ROLES, buildSampleJob, searchRoles };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (typeof globalThis !== "undefined") {
    globalThis.ROLETRACE_ROLES = api;
  }
})();