# Freelancing Automation Portfolio | Mythili Reddy

Five connected projects using JavaScript, n8n, Google Apps Script, Google Sheets, REST APIs, Geoapify and Gemini. Built to support a beginner freelancer's research, draft preparation and client tracking with human review.

## Projects

| Project | Purpose | Demonstration |
|---|---|---|
| [01 Job Hunter](01-job-hunter/README.md) | Discover, score and track project listings | Existing n8n and Apps Script templates; [published repository](https://github.com/mythilireddy61/smart-freelance-job-hunter) |
| [02 Lead Finder](02-lead-finder/README.md) | Find public business listings, deduplicate, report | Manual execution reported 20 new leads, zero failed searches |
| [03 AI Proposals](03-ai-proposals/Proposal.gs) | Draft proposals for selected pending jobs | Two generated drafts shown in the user's spreadsheet |
| [04 Client CRM](04-client-crm/CRM.gs) | Track opportunities, calculate follow-ups, report, dashboard | Email screenshot showed 60 total leads and 58 new leads; dashboard creation log confirmed |
| [05 AI Outreach](05-ai-outreach/Outreach.gs) | Draft email and WhatsApp outreach for chosen businesses | User reported successful setup; scheduled executions are not independently verified |

```mermaid
flowchart LR
 J[Job Hunter] --> S[Smart Jobs]
 S --> P[AI Proposals]
 L[Lead Finder] --> B[Business Leads]
 B --> C[Client CRM]
 C --> D[Dashboard and personal report]
 C --> O[AI Outreach]
 P --> R[Human review]
 O --> R
```

## Start here

See [setup](docs/SETUP.md) and [portfolio safety checklist](docs/PUBLISH.md). Use the synthetic CSVs in examples for a screenshot or demo. The first two projects are previously prepared source packages. Projects 3–5 are reconstructed, cleaned templates based on the implemented workflow, not exact exports from the live Google Apps Script projects. They are syntax-checked locally, not executed against live APIs in this package. Test with dummy data and a separate spreadsheet before replacing any live script.

## Important limitations

- Research scores and suggested prices are heuristic; not guarantees of paid work, verified buyers or confirmed eligibility.
- Free quotas, model availability, provider policies and freelance marketplace fees may change.
- No automatic application submission or client messaging. Review outreach for accuracy, consent, appropriateness and platform rules.
- Public listings may be incomplete; missing a website field is not proof that a business has no website.
- Keep API keys, spreadsheet IDs, account addresses, private leads and personal notes outside a public repository.
- Scheduled Apps Script runs depend on quotas, account authorization and triggers; schedules are approximate.
