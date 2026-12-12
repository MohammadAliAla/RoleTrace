# RoleTrace

Check an English résumé against a job posting and see the exact sentences behind each skill match. Everything runs locally in a modern browser.

## Try it

1. Download the latest archive from **Releases** in the right sidebar (or the [latest release](https://github.com/MohammadAliAla/RoleTrace/releases/latest)), unzip it, and open index.html (keep skills.js and matcher.js in the same folder).
2. Select **Try an example** or paste both documents. Add any specialized skills separated by commas (use `|` for aliases, for example `Business intelligence|BI`).
3. Select **Compare skills**. Review missing mentions first, then inspect the quoted evidence. Print the report or save it as PDF.

The example finds four of six skills. It recognizes NLP and Amazon Web Services as aliases and highlights SQL and Kubernetes for review.

## How matching works

- **PDF-friendly splitting:** Rejoins soft line wraps and preserves common abbreviations (`M.S.`, `Dr.`, `Inc.`, `e.g.`) before splitting text into lines and sentences.
- **Boundary-aware matching:** Avoids false positives from file extensions (`Node.js` or `matcher.js` triggering `JS`), hyphenated negations (`non-SQL`), and ordinary English words (`rest`, `excel`, `swift`, `go to`), while matching versioned tools (`Python3.11`, `C++20`) and flexible hyphens/spaces (`scikit learn` / `scikit-learn`).
- **Alias merging:** Counts each recognized skill once. Custom `|` aliases merge into matching built-in skills rather than creating duplicates.
- **Better evidence selection:** Prefers full experience sentences over dense `Skills:` keyword lists when picking the displayed quote.

This is a rule-based vocabulary tool for applicants. It cannot verify proficiency, understand full-sentence negation, or predict hiring outcomes. While `matcher.js` exposes a heuristic `preferred` flag and full match lists, the browser UI currently counts required and optional mentions equally. No backend, analytics, uploads, or API keys. Exported reports may contain personal information.

## Development

Edit the structured skill catalog in [matcher.js](matcher.js). Run `node test.js` (Node.js 18+) to execute the built-in `node:test` suite covering aliases, boundaries, false positives, PDF line wraps, evidence selection, and input validation.