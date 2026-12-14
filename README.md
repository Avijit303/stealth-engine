# Stealth Engine

A local-first React workspace for organizing small-business work and tracking payments received and business costs. It is an operations tool, not an income forecast or a promise of earnings.

## What it does

- Includes five tailored starter workflows: freelance services, tutoring/coaching, online shops, home food businesses, and repair/home services.
- Keeps each use case's checklist separate, labels transactions with their business context, and adapts ledger prompts to the selected work.
- Provides a work board for projects, lessons, orders, and service calls, with due dates, status, and quoted/agreed amounts clearly separated from collected payments.
- Records payments and paid expenses with date, customer/vendor, description, and currency.
- Calculates monthly received, costs, and net cash flow for the selected currency.
- Saves the checklist and ledger in your browser's local storage.
- Exports cash transactions and work-board items as CSV for spreadsheets or backup.
- Tests core data loading, monthly summaries, and safe CSV export; GitHub Actions runs tests and a production build on Node.js 18, 20, and 22.

## Run locally

Install Node.js 18 or newer, then:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To validate a production build:

```bash
npm test
npm run build
npm run preview
```

## Privacy and limitations

The app does not connect to banks, payment providers, marketplaces, or customer accounts. It does not send messages, manage inventory, schedule jobs on a calendar, collect payments, or automate outreach. The work board is a reminder list, not an invoice or accounts-receivable system. Records stay in the current browser profile unless you export them. Clearing browser storage can delete your records, so export a CSV backup when needed. CSV exports escape spreadsheet formula-like text.

Currency selection changes which currency is included in the monthly summary; it does not convert or reconcile currencies. The tutoring workflow advises using a privacy-safe learner reference and not storing minors' personal information here. Food-business and trade reminders are prompts to check local rules, not legal or safety advice. This is a lightweight personal tracker, not accounting, tax, invoicing, inventory, or financial advice.

## Publish to GitHub

Install Node.js, run `npm install` to create the dependency lockfile, and create a new repository named `stealth-engine` under `Avijit303`. Then authenticate Git on your computer and run these commands from this folder. The explicit staging list includes only application files; it leaves the unrelated notes and reports in this folder out of GitHub.

```bash
git init
git add .gitignore .github/workflows/ci.yml README.md index.html package.json package-lock.json src tests vite.config.js stealth_income_engine.jsx
git commit -m "Build local-first small-business dashboard"
git branch -M main
git remote add origin https://github.com/Avijit303/stealth-engine.git
git push -u origin main
```

GitHub Actions will run the tests and production build after the first push.
