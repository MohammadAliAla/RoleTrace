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
console.log("Passed", cases.length, "cases");
