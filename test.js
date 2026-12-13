const test = require("node:test");
const assert = require("node:assert/strict");
const { analyze, extractResumeSkills, suggestExtraKeywords, normalizeText, skills } = require("./matcher.js");
const { roles, buildSampleJob, searchRoles } = require("./roles.js");

test("original core cases", () => {
  const cases = [
    ["JavaScript NoSQL", "Java SQL", [], 0, 2],
    ["AWS and K8s", "Amazon Web Services and Kubernetes", [], 2, 2],
    ["NLP", "natural language processing, NLP", ["NLP"], 1, 1],
    ["C++, .NET", "C#, C++, .NET", [], 2, 3],
    ["Grant writing", "Grant-writing", ["grant writing"], 1, 1],
    ["English", "Unlisted", [], 0, 0],
    ["python", "Python Python Python", [], 1, 1],
    ["x", "literal .*", [".*"], 0, 1]
  ];
  for (const [cv, job, extra, found, total] of cases) {
    const res = analyze(cv, job, extra);
    assert.equal(res.found, found, `found mismatch for: ${job}`);
    assert.equal(res.total, total, `total mismatch for: ${job}`);
  }
});

test("catalog has 200+ skills and zero duplicate aliases", () => {
  assert.ok(skills.length >= 200, `expected >= 200 skills, got ${skills.length}`);
  const seen = new Set();
  for (const def of skills) {
    for (const a of def.aliases) {
      const key = (typeof a === "string" ? a : a.text).toLowerCase();
      assert.ok(!seen.has(key), `duplicate alias found: ${key}`);
      seen.add(key);
    }
  }
});

test("blocks file extensions and dot-frameworks from false-matching JS/TS/SQL/HTML/CSS", () => {
  const res = analyze(
    "Built Node.js server. Edited matcher.js, app.ts, index.html, styles.css, and schema.sql.",
    "Requires JavaScript, TypeScript, HTML, CSS, SQL, and Node.js."
  );
  assert.equal(res.total, 6);
  assert.equal(res.found, 1);
  const matched = res.rows.filter(r => r.evidence).map(r => r.skill);
  assert.deepEqual(matched, ["Node.js"]);
});

test("avoids false positives on ordinary English words across expanded catalog", () => {
  const noise =
    "During Spring 2024 I worked with the rest of the team to react quickly, spark ideas, " +
    "express interest, pick up the slack, and deliver swift results. Had no notion of angular velocity " +
    "or rust prevention. I excel at helping people go to market and hold a TS/SCI clearance. " +
    "Used non-SQL storage. Built a wooden flask and ate celery in jest.";
  const scan = extractResumeSkills(noise);
  assert.equal(scan.count, 0, `unexpected hits: ${scan.skills.map(s => s.skill).join(", ")}`);
});

test("matches legitimate technical usage across expanded categories", () => {
  const res = analyze(
    "Built REST APIs in Go, Next.js, and ASP.NET Core. Used Snowflake, dbt, Pytest, OWASP, Figma, and GA4.",
    "Looking for RESTful services, Golang, NextJS, .NET, Snowflake, dbt, Pytest, OWASP, Figma, and Google Analytics."
  );
  assert.equal(res.total, 10);
  assert.equal(res.found, 10);
  assert.equal(res.readiness.level, "strong");
  assert.equal(res.readiness.coveragePct, 100);
});

test("matches versioned skills and symmetric hyphen/space forms", () => {
  const res = analyze(
    "Migrated Python3.11 and C++20 codebases; trained models with scikit learn.",
    "Python, C++, and scikit-learn required."
  );
  assert.equal(res.found, 3);
  assert.equal(res.total, 3);
});

test("merges custom aliases into existing skills regardless of order", () => {
  const forward = analyze("Built text mining tools.", "NLP required.", ["NLP|text mining"]);
  assert.equal(forward.total, 1);
  assert.equal(forward.found, 1);
  assert.equal(forward.rows[0].skill, "Natural language processing");

  const reversed = analyze("Built text mining tools.", "NLP required.", ["text mining|NLP"]);
  assert.equal(reversed.total, 1);
  assert.equal(reversed.found, 1);
  assert.equal(reversed.rows[0].skill, "Natural language processing");
});

test("preserves abbreviations and rejoins PDF soft line wraps", () => {
  const res = analyze(
    "M.S. in CS. Worked on e.g. natural language\nprocessing pipelines for Dr. Smith at Acme Inc. in the U.S. market.",
    "Natural language processing required."
  );
  assert.equal(res.found, 1);
  assert.equal(
    res.rows[0].evidence,
    "Worked on e.g. natural language processing pipelines for Dr. Smith at Acme Inc. in the U.S. market."
  );
});

test("prefers experience bullets over Skills header lists while keeping all matches", () => {
  const res = analyze(
    "Skills: Python, AWS, Docker\nArchitected a Python ETL service on AWS reducing latency by 40%.",
    "Python required."
  );
  assert.equal(res.rows[0].evidence, "Architected a Python ETL service on AWS reducing latency by 40%.");
  assert.equal(res.rows[0].evidenceMatches.length, 2);
});

test("separates standard vs preferred skills, captures matchedTerms, and lists resumeOnly skills", () => {
  const res = analyze(
    "Deployed NLP services on Amazon Web Services with Docker and PyTorch.",
    "Natural language processing and SQL required. Kubernetes preferred."
  );
  const bySkill = Object.fromEntries(res.rows.map(r => [r.skill, r]));

  assert.equal(bySkill["Natural language processing"].priority, "standard");
  assert.deepEqual(bySkill["Natural language processing"].matchedTerms, ["NLP"]);
  assert.equal(bySkill.Kubernetes.priority, "preferred");

  assert.equal(res.readiness.requiredFound, 1);
  assert.equal(res.readiness.requiredTotal, 2);
  assert.equal(res.readiness.preferredFound, 0);
  assert.equal(res.readiness.preferredTotal, 1);
  assert.equal(res.readiness.level, "partial");

  const extraResumeSkills = res.resumeOnly.map(s => s.skill);
  assert.ok(extraResumeSkills.includes("AWS"));
  assert.ok(extraResumeSkills.includes("Docker"));
  assert.ok(extraResumeSkills.includes("PyTorch"));
});

test("extractResumeSkills works standalone on a résumé without a job posting", () => {
  const scan = extractResumeSkills("Built FastAPI microservices with PostgreSQL15 and Docker Compose.");
  const names = scan.skills.map(s => s.skill);
  assert.deepEqual(names, ["FastAPI", "Microservices", "PostgreSQL", "Docker"]);
  assert.equal(scan.count, 4);
});

test("validates bad inputs cleanly", () => {
  assert.throws(() => analyze("", "Python"), /Enter both documents/);
  assert.throws(() => analyze(null, "Python"), /Enter both documents/);
  assert.throws(() => extractResumeSkills("   "), /Enter a résumé/);
  const fromString = analyze("Used dbt daily.", "dbt required.", "dbt");
  assert.equal(fromString.found, 1);
  assert.equal(fromString.total, 1);
});

test("roles catalog aligns with skills.js and parses cleanly in analyze()", () => {
  const catalogNames = new Set(skills.map(s => s.name));
  assert.ok(roles.length >= 15, "expected at least 15 preset roles");

  for (const role of roles) {
    for (const s of [...role.required, ...role.preferred]) {
      assert.ok(catalogNames.has(s), `Role "${role.title}" references unknown skill "${s}"`);
    }
    const jobText = buildSampleJob(role);
    const res = analyze(role.sampleResume, jobText);
    assert.ok(res.total >= role.required.length, `Sample job under-matched for ${role.title}`);
    assert.ok(res.found > 0, `Sample resume should match at least one skill for ${role.title}`);
  }

  assert.ok(searchRoles("devops").some(r => r.title.includes("DevOps")));
  assert.ok(searchRoles("PyTorch", "AI & Data").length >= 1);
});

test("normalizes PDF ligatures, soft hyphens, NBSPs, and em-dashes before matching", () => {
  const messyPdf = "Built Work\ufb02ow pipelines with Fast\u00ADAPI and Python\u00A03.11\u2014deployed on AWS and \ufb01gma.";
  assert.ok(normalizeText(messyPdf).includes("Workflow"));
  assert.ok(normalizeText(messyPdf).includes("FastAPI"));

  const res = analyze(messyPdf, "FastAPI, Python, AWS, and Figma required.");
  assert.equal(res.found, 4);
  assert.equal(res.total, 4);
});

test("suggestExtraKeywords surfaces untracked technical terms without leaking catalog skills", () => {
  const jd =
    "Deploy Spring Boot on Amazon Web Services with DuckDB, LangFuse, Auth0, S3, and GD&T. " +
    "You will collaborate with product managers to deliver scalable systems.";
  const suggested = suggestExtraKeywords(jd).map(s => s.term);

  for (const expected of ["DuckDB", "LangFuse", "Auth0", "S3", "GD&T"]) {
    assert.ok(suggested.includes(expected), `expected suggestion "${expected}" in [${suggested.join(", ")}]`);
  }
  for (const excluded of ["Spring", "Boot", "Amazon", "Web", "Services", "Deploy"]) {
    assert.ok(!suggested.includes(excluded), `unexpected suggestion "${excluded}"`);
  }

  // Once added via extra, it disappears from suggestions
  const afterAdding = suggestExtraKeywords(jd, ["DuckDB"]).map(s => s.term);
  assert.ok(!afterAdding.includes("DuckDB"));
});