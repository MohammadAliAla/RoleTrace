const {analyze} = require("./matcher.js");
const cases = [
  ["JavaScript NoSQL", "Java SQL", [], 0, 2],
  ["AWS and K8s", "Amazon Web Services and Kubernetes", [], 2, 2],
  ["NLP", "natural language processing, NLP", ["NLP"], 1, 1],
  ["C++, .NET", "C#, C++, .NET", [], 2, 3],
  ["Grant writing", "Grant-writing", ["grant writing"], 1, 1],
  ["English", "Unlisted", [], 0, 0],
  ["python", "Python Python Python", [], 1, 1],
  ["x", "literal .*", [".*"], 0, 1],
  ["PG", "PostgreSQL required", ["Postgres|PG"], 1, 1],
  ["AWS", "Amazon Web Services", ["Desktop support|AWS"], 1, 1],
  ["Customer service", "Customer‑service experience", [], 1, 1]
];
for (const [cv, job, extra, found, total] of cases) {
  const result = analyze(cv, job, extra);
  if (result.found !== found || result.total !== total) throw Error(job);
}
const assert = require("node:assert/strict");
const examples = require("./examples.js");
const {rankRoles} = require("./matcher.js");
const job = "Preferred: SQL, Excel\nRequired skills:\n- Python\n- SQL";
const weighted = analyze("SQL", job, [], "weighted");
assert.equal(weighted.earned, 2);
assert.equal(weighted.possible, 5);
assert.equal(analyze("SQL", job, [], "required").score, 0.5);
assert.equal(analyze("SQL", "SQL", [], "required").score, null);
assert.equal(analyze("SQL", "Must-have: SQL\nNice to have: Java", [], "required").total, 1);
const jobs = [{job: "Required: SQL\nOptional: Python, Java"}, {job: "Required: Python\nOptional: SQL"}];
assert.equal(rankRoles("SQL", jobs, [], "all")[0].role, jobs[1]);
assert.equal(rankRoles("SQL", jobs, [], "required")[0].role, jobs[0]);
assert.equal(new Set(examples.map(role => role.title)).size, 12);
for (const {cv, job} of examples) {
  const all = analyze(cv, job);
  const required = analyze(cv, job, [], "required");
  const weighted = analyze(cv, job, [], "weighted");
  assert.ok(required.total > 0 && required.total < all.total);
  assert.equal(weighted.possible, all.total + required.total);
  assert.equal(weighted.earned, all.found + required.found);
  for (const rule of ["all", "weighted", "required"]) {
    const ranking = rankRoles(cv, examples, [], rule);
    assert.equal(ranking.length, examples.length);
    assert.ok(ranking.every(({result}, i) => !i || result.score <= ranking[i-1].result.score));
  }
}
console.log("Passed matching, scoring and ranking checks for", examples.length, "examples");
