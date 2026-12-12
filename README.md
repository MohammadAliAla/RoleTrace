# RoleTrace

Paste an English résumé and a job posting to check which skills appear in both. RoleTrace quotes the text so you can decide what belongs in your résumé.

## Try it

1. [Download the project](https://github.com/MohammadAliAla/RoleTrace/archive/refs/heads/main.zip), unzip it and open **index.html** in the extracted folder with matcher.js and examples.js.
2. Choose **One job posting** to compare two texts, or **Rank all sample roles** to compare one résumé with 12 fictional postings. Pick a scoring rule.
3. Paste your text and submit, or select a sample and load it to run immediately. Ranking mode loads only the sample résumé. Expand a role to inspect its posting and evidence.

## Scoring rules

| Rule | What counts | NLP engineer example |
| --- | --- | --- |
| All skills equally | One point per recognized skill | 5/7 (71%) |
| Required skills count twice | Two points per required skill, one per other skill | 9/12 (75%) |
| Required skills only | One point per required skill, others excluded | 4/5 (80%) |

Start a line with **Required:** or **Preferred:** to label that line and following lines until the next recognized heading. Must-have, Minimum, Optional and Nice-to-have also work. Text before the first heading is unmarked. The matcher does not infer priority from sentences like “Python is essential.” A skill listed twice takes its required priority.

Rankings use the fraction of available points earned, then the number of skills mentioned to break ties. The percentage measures skill mentions only. It says nothing about hiring odds or the strength of experience. Use the print button to save a report as PDF.

## How matching works

The engine splits text into lines and sentences, matches bounded phrases case-insensitively and counts each recognized skill once. Add custom aliases with a vertical bar, for example `Business intelligence|BI`. Start with a built-in name or alias to extend it, for example `PostgreSQL|PG`. If two entries share an alias, the first entry keeps it.

RoleTrace counts mentions, so a phrase like “no Kubernetes experience” still counts. Read each quote and check whether the job lists the skill as required or preferred. The app runs locally in your browser. Exported reports may contain personal information.

## Development

Edit the vocabulary in [matcher.js](matcher.js). Edit the fictional examples in [examples.js](examples.js). Run `node test.js` to check aliases, punctuation, boundaries duplicate handling, scoring and ranking.
