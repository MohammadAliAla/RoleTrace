# RoleTrace

Check an English résumé against a job posting and see the exact sentences behind each skill match. Everything runs locally in a modern browser.

## Try it

1. [Download the project](https://github.com/MohammadAliAla/RoleTrace/archive/refs/heads/main.zip), unzip it and open **index.html** alongside matcher.js.
2. Select **Try an example** or paste both documents. Add any specialized skills separated by commas.
3. Select **Compare skills**. Review missing mentions first, then inspect the quoted evidence. Print the report or save it as PDF.

The example finds four of six skills. It recognizes NLP and Amazon Web Services as aliases and highlights SQL and Kubernetes for review.

## How matching works

The engine splits text into lines and sentences, matches bounded phrases case-insensitively and counts each recognized skill once. Add custom aliases with a vertical bar, for example `Business intelligence|BI`. Use the first matching sentence to check context.

This is a rule-based vocabulary tool for applicants. It cannot verify proficiency, understand negation or distinguish mandatory skills from preferences. It does not predict hiring outcomes. No backend, analytics, uploads or API keys. Exported reports may contain personal information.

## Development

Edit the vocabulary in [matcher.js](matcher.js). Run `node test.js` to check aliases, punctuation, boundaries and duplicate handling.
