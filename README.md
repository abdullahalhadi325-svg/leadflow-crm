<div align="center">

<img src="docs/banner.png" alt="LeadFlow CRM" width="100%">

# LeadFlow CRM

**Pipeline, follow-ups and team reports** · Lead আসে, follow-up হারায় না

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2ea44f?style=for-the-badge)](https://leadflow-crm-demo-six.vercel.app)
[![CI](https://github.com/abdullahalhadi325-svg/leadflow-crm/actions/workflows/ci.yml/badge.svg)](https://github.com/abdullahalhadi325-svg/leadflow-crm/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/abdullahalhadi325-svg/leadflow-crm?style=for-the-badge)](https://github.com/abdullahalhadi325-svg/leadflow-crm/releases/tag/v1.0.0)
![React](https://img.shields.io/badge/React-Vite-61dafb?style=for-the-badge&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Concept](https://img.shields.io/badge/Concept_Project-Sample_Data-f59e0b?style=for-the-badge)

</div>

> **Honest label:** this is a concept project by Abdullah Al Hadi with sample data stored in your browser. It is not a live client system, and that honesty is part of the offer.

## Screenshots

<div align="center"><img src="docs/screenshots/mobile-landing.webp" width="260" alt="mobile-landing"> | <img src="docs/screenshots/mobile-dashboard.webp" width="260" alt="mobile-dashboard"> | <img src="docs/screenshots/desktop-kanban.webp" width="260" alt="desktop-kanban"></div>

## Why this exists

Agencies lose deals in chat threads and memory. LeadFlow keeps every lead, follow-up and taka of pipeline in one place.

## Features

| | |
|---|---|
| ✅ | Kanban pipeline: drag on desktop, stage sheet on mobile |
| ✅ | Lead timeline, notes, call log and WhatsApp template copy |
| ✅ | Follow-up tasks grouped overdue, today and upcoming |
| ✅ | Reports by stage, source and rep with CSV export |
| ✅ | Team performance and editable pipeline stages |
| ✅ | Owner and Sales Rep roles with scoped visibility |

## Try the guided tour

1. Add a lead
2. Assign a rep and follow-up date
3. Move it to Proposal
4. Mark it Won
5. Watch dashboard revenue and conversion change

Open the [live demo](https://leadflow-crm-demo-six.vercel.app) — no password, pick a role and start. Use **Reset Demo** any time to restore sample data.

## Tech stack

React · Vite · Tailwind CSS · Framer Motion · localStorage data layer · GitHub Actions CI and release builds · Vercel hosting

## Architecture

```mermaid
flowchart LR
  UI[Mobile-first UI] --> Store[Shared store]
  Store --> Calc[Calculation helpers]
  Store --> LS[(localStorage)]
  Calc --> Reports[Dashboard and reports]
  Store -. production .-> API[Supabase / REST API]
```

## API and data

`src/lib/calc.js` exports `pipelineValue`, `wonRevenue`, `conversionRate`, `classifyDue`, `stageSummary`, `sourceReport`, `repReport`, `lostReasons`, `moveLead`. One shared localStorage store drives dashboard, pipeline, tasks and reports.

There are **no fake HTTP endpoints** in this demo. Production path: replace the data layer with Supabase tables and row-level security, real authentication, and server-side validation, keeping the same calculation helpers. See [API and Data](wiki/API-and-Data.md) in the wiki pages prepared with this repo.

## Getting started

```bash
git clone https://github.com/abdullahalhadi325-svg/leadflow-crm.git
cd leadflow-crm
npm ci
npm run dev
```

## Testing

```bash
npm test   # 11 calculation test groups
npm run build
```

CI runs tests and build on every push; releases attach a built `dist` zip.

## Project structure

```text
src/          UI, views and components
src/lib/      data layer, seed data, calculation helpers
tests/        calculation tests
docs/         design system, banner, screenshots
.github/      CI and release workflows
```

## Roadmap

- [ ] Supabase backend with authentication and row-level security
- [ ] Multi-device sync and audit log
- [ ] Production deployment guide

## Author

**Abdullah Al Hadi** — founder, developer and marketer from Bangladesh.
[Portfolio](https://abdullahalhadi.vercel.app) · [GitHub](https://github.com/abdullahalhadi325-svg)

## Licence

No licence file: copyright retained by Abdullah Al Hadi. Ask before reuse.

<div align="center"><sub>Designed & Developed by Abdullah Al Hadi</sub></div>
