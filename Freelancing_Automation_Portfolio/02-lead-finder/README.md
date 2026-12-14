# Smart Client Lead Finder

A serverless lead research automation for beginner freelancers, built using Google Apps Script, JavaScript, Geoapify Places API, Google Sheets and MailApp.

## Features
- Searches five business categories across a 15 km radius around central Hyderabad.
- Collects public business listing information and source links.
- Suggests category-based freelance services and a heuristic research priority score.
- Deduplicates by Place ID against existing spreadsheet rows.
- Sends one daily plain-text report with up to 20 new leads, and records them in Google Sheets.
- Runs on Google servers via a manually configured daily trigger; no local n8n instance required.

## Architecture

```mermaid
flowchart TD
  A[Daily time-driven trigger] --> B[Geoapify Places API]
  B --> C[Filter named businesses and deduplicate Place IDs]
  C --> D[Rank research priority]
  D --> E[Send personal email report]
  E --> F[Append selected leads to Sheets]
```

## Setup
Follow [the setup guide](docs/SETUP.md). Use [the dummy CSV](examples/dummy-leads.csv) for the header template and portfolio demos. Never commit real credentials or private business lead lists.

## Validation
The user successfully ran the equivalent Apps Script on December 12, 2026, with 20 new leads and zero failed category searches reported in the execution log. This package reproduces that simplified working logic; its JavaScript was syntax-checked locally. The scheduled run has not been independently verified.

## Limitations
This is prospect research, not a list of confirmed buyers. A missing website field does not prove there is no website. Scores are heuristic and not hiring probability. Business details may be incomplete or stale; verify them manually. Respect provider quotas, terms and attribution requirements. The fixed search radius and limit may eventually exhaust new records. Email precedes database writes, so a failed write after email submission may cause repeat reports. Avoid concurrent runs. The current version uses plain text rather than HTML and does not rotate locations. No automated outreach to businesses occurs.

Data provided by [Geoapify](https://www.geoapify.com/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Portfolio description
Developed a scheduled business prospect research automation using JavaScript and REST APIs, integrating lead prioritization, ID-based deduplication, spreadsheet storage and personal email reporting.
