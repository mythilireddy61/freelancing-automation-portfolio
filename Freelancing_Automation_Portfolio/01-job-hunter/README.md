# Smart Freelance Job Hunter

A portfolio project that automates freelance project discovery, ranking, tracking and email reporting. Built with JavaScript, n8n, REST APIs, Google Sheets and Google Apps Script.

| Version | Features |
|---|---|
| V1 | Single search, spreadsheet upsert, text report |
| V2 | Ten searches, keyword screening, relevance scores, duplicate filtering, HTML daily status |
| V3 | Serverless scheduled execution, pending-job recovery, HTML report |

## Architecture
```mermaid
flowchart TD
 A[Daily schedule] --> B[Fetch project API]
 B --> C[Filter and rank]
 C --> D[Compare saved IDs]
 D --> E[Daily report]
 E --> F[Google Sheets]
```
V2 saves before sending; V3 stages pending rows, sends, then commits.

## Getting started
See [Setup](docs/SETUP.md) and [Architecture](docs/ARCHITECTURE.md). The workflow files are sanitized templates, disabled by default. Configure your own credentials and sheet IDs.

## Limitations
Keyword scores are heuristic, not client verification. Platform bidding, commissions and balance requirements may apply. No jobs are automatically applied to. Apps Script has quotas and approximate scheduling; n8n local execution requires an awake machine. Pending recovery is not exactly-once delivery; an email may repeat if saving fails after submission. Do not run multiple versions against the same sheet concurrently.

## Portfolio summary
Built a multi-version freelance discovery automation integrating REST APIs, JavaScript, Google Sheets, daily email reports and serverless scheduling.
