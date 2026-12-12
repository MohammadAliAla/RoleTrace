# RoleTrace

Paste an English résumé and a job posting to check which skills appear in both. RoleTrace quotes the text so you can decide what belongs in your résumé.

## Try it

1. [Download the project](https://github.com/MohammadAliAla/RoleTrace/archive/refs/heads/main.zip), unzip it and open **index.html** alongside matcher.js.
2. Select **Try an example** or paste both documents. Add any specialized skills separated by commas.
3. Select **Compare skills**. Read the gaps and check the quoted text. Use your browser’s print dialog to save a PDF.

The example finds four of six skills. It recognizes NLP and Amazon Web Services as aliases and highlights SQL and Kubernetes for review.

## How matching works

The engine splits text into lines and sentences, matches bounded phrases case-insensitively and counts each recognized skill once. Add custom aliases with a vertical bar, for example `Business intelligence|BI`. Start with a built-in name or alias to extend it, for example `PostgreSQL|PG`. If two entries share an alias, the first entry keeps it.

RoleTrace counts mentions, so a phrase like “no Kubernetes experience” still counts. Read each quote and check whether the job lists the skill as required or preferred. The app runs locally in your browser. Exported reports may contain personal information.

## Development

Edit the vocabulary in [matcher.js](matcher.js). Run `node test.js` to check aliases, punctuation, boundaries and duplicate handling.
