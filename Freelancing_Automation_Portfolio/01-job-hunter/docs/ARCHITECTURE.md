# Architecture and security
- Fetch up to 20 projects per search; ten queries in V2/V3.
- Match skill keywords and assign a relevance score; screen selected suspicious phrases.
- Compare Job_ID against previously saved rows.
- V2 branches on new jobs; V3 stages pending jobs and sends a daily status even when all searches fail.
- Reports display up to 15 jobs, with remaining rows in Sheets.
- Keep OAuth credentials in the workflow credential store, not source control.
- V3 escapes HTML and protects formula-like cell values. For n8n, review untrusted spreadsheet values and links before use.
- Public API availability and platform fees can change. Verify manually.
