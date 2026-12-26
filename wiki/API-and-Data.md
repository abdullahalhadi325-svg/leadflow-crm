# API and Data

`src/lib/calc.js` exports `pipelineValue`, `wonRevenue`, `conversionRate`, `classifyDue`, `stageSummary`, `sourceReport`, `repReport`, `lostReasons`, `moveLead`. One shared localStorage store drives dashboard, pipeline, tasks and reports.

No HTTP API exists in the demo; do not call invented endpoints. Production design: REST/Supabase tables mirroring seed entities, auth with role claims, RLS per workspace, server validation of money and stock, idempotent writes for payments/orders.
