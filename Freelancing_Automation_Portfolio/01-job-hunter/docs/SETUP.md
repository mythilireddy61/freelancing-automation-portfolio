# Setup
## V1/V2
Import the selected JSON in n8n. Create a private spreadsheet; V1 tab is Daily Jobs with the first seven columns in the sample CSV, V2 tab is Smart Jobs with all twelve. Set document IDs, connect your own Google Sheets and Gmail credentials, set recipient and test manually. Keep timezone Asia/Kolkata. Publish only after testing.
## V3
Create a private spreadsheet with Smart Jobs tab and the twelve header fields from examples/dummy-jobs.csv. Open Extensions > Apps Script, paste Code.gs, set sheetId and email, save and run runDailyJobHunter once. Authorize access. Check the email and spreadsheet. Run setupDailyTrigger once, verify one trigger for 8–9 AM IST. Disable older schedules only after successful testing.
## Testing
Use dummy data for screenshots. Check new jobs, repeated IDs, empty results, partial API failure and email delivery. Do not publish secrets, email addresses or sheet IDs. The packaged templates have not been run against your accounts.
