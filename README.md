# LeadFlow CRM

Lead আসে, follow-up হারায় না। Pipeline CRM for agency & service teams.

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://leadflow-crm-demo-six.vercel.app)
[![CI](https://github.com/abdullahalhadi325-svg/leadflow-crm/actions/workflows/ci.yml/badge.svg)](https://github.com/abdullahalhadi325-svg/leadflow-crm/actions/workflows/ci.yml)

**Live demo:** https://leadflow-crm-demo-six.vercel.app

> **Concept Project.** This is a portfolio concept demo built by Abdullah Al Hadi.
> All names, numbers and records are sample data stored in your browser
> (localStorage). No real client, revenue or payment is involved.

## Features

- Owner / Sales Rep roles (rep sees only own leads)
- Pipeline Kanban: drag-and-drop on desktop, stage sheet on mobile
- Lead detail with timeline, notes, call log and WhatsApp template copy
- Tasks: overdue / today / upcoming, complete and snooze
- Reports: conversion by stage, source and rep, CSV export
- Team performance and editable pipeline stages
- SaaS landing with concept pricing, guided tour and Reset Demo

## Tech stack

- React 18 + Vite 5
- Tailwind CSS 4
- Framer Motion
- Mobile-first UI (bottom navigation, bottom sheets), fully usable on desktop

## Run locally

```bash
npm ci
npm run dev
```

## Test & build

```bash
npm test
npm run build
```

## Project structure

```
src/          app source (views, components, lib/calc + lib/data)
tests/        calculation tests (node tests/calc.test.mjs)
docs/         design system notes
public/       static assets
```

## Roadmap

Production version would add a real backend (Supabase/Postgres), authentication,
multi-user sync and payment integration. The current demo keeps data per-browser
behind a data-layer abstraction so that swap stays clean.

## Author

**Abdullah Al Hadi** — founder, developer, marketer.
Portfolio: https://abdullahalhadi.vercel.app

Concept demo by Abdullah Al Hadi. All rights reserved.
