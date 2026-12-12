const test = require("node:test");
const assert = require("node:assert/strict");
const { analyze } = require("./matcher.js");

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

test("avoids false positives on ordinary English words and TS/SCI clearance", () => {
  const res = analyze(
    "Worked with the rest of the team to deliver swift fixes, excel at delivery, and go to market. Active TS/SCI clearance.",
    "Requires REST, Swift, Excel, Golang, and TypeScript."
  );
  assert.equal(res.total, 5);
  assert.equal(res.found, 0);
});

test("matches legitimate technical usage of REST, Swift, Excel, Go, and ASP.NET", () => {
  const res = analyze(
    "Built REST APIs in Go and ASP.NET Core. Shipped iOS apps in Swift and models in Microsoft Excel.",
    "Looking for RESTful services, Golang, .NET, Swift, and Excel."
  );
  assert.equal(res.total, 5);
  assert.equal(res.found, 5);
});

test("matches versioned skills and symmetric hyphen/space forms", () => {
  const res = analyze(
    "Migrated Python3.11 and C++20 codebases; trained models with scikit learn.",
    "Python, C++, and scikit-learn required."
  );
  assert.equal(res.found, 3);
  assert.equal(res.total, 3);
});

test("blocks hyphenated negations like non-SQL", () => {
  const res = analyze("Worked strictly with non-SQL stores.", "SQL required.");
  assert.equal(res.found, 0);
  assert.equal(res.total, 1);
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

test("classifies preferred vs standard requirements and returns highlight spans", () => {
  const res = analyze(
    "Built Python pipelines.",
    "Python required. Kubernetes preferred."
  );
  const bySkill = Object.fromEntries(res.rows.map(r => [r.skill, r]));
  assert.equal(bySkill.Python.priority, "standard");
  assert.equal(bySkill.Kubernetes.priority, "preferred");

  const span = bySkill.Python.evidenceMatches[0].spans[0];
  assert.equal(bySkill.Python.evidence.slice(span[0], span[1]), "Python");
});

test("validates bad inputs cleanly", () => {
  assert.throws(() => analyze("", "Python"), /Enter both documents/);
  assert.throws(() => analyze(null, "Python"), /Enter both documents/);
  const fromString = analyze("Used dbt daily.", "dbt required.", "dbt");
  assert.equal(fromString.found, 1);
  assert.equal(fromString.total, 1);
});