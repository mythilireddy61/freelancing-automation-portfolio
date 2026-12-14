# Setup

1. Create a private Google spreadsheet with a tab named Business Leads. Copy the header row from the dummy CSV into A1:K1, with one heading per column. Remove the dummy row before production use.
2. Create a Geoapify account and API key. Keep within the free plan and provider usage terms.
3. Create a Google Apps Script project. Paste Code.gs. Enable the manifest in project settings and use the supplied appsscript.json for a fresh project.
4. In Project Settings > Script Properties, add GEOAPIFY_API_KEY, REPORT_EMAIL and SPREADSHEET_ID. Put actual values in the Value fields, not the source code. The email should be your own address. Rotate any previously exposed key.
5. Save and run runDailyLeadFinder manually. Review and authorize the requested permissions. Check the execution log, sheet and inbox.
6. In Triggers, add a time-driven Day timer for runDailyLeadFinder, Head deployment, 1–2 PM Asia/Kolkata, with daily failure notification. Keep only one trigger.
7. Check the next scheduled run; timing is approximate. No web app deployment is required.

## Troubleshooting
If there is an unknown execution error, use a single-account browser session and check the Executions view. Verify properties without logging their values. API failures are counted and reported; check provider access and quota. Do not publish account IDs, API keys, or actual lead data in a public repository.
