// LeadFlow core calculations — pure functions, unit-tested in tests/calc.test.mjs
export const OPEN_EXCLUDE = ['won', 'lost'];
export const isOpen = (lead) => !OPEN_EXCLUDE.includes(lead.stage);
export const pipelineValue = (leads) => leads.filter(isOpen).reduce((s, l) => s + (+l.value || 0), 0);
export const wonLeads = (leads) => leads.filter((l) => l.stage === 'won');
export const lostLeads = (leads) => leads.filter((l) => l.stage === 'lost');
export const wonRevenue = (leads) => wonLeads(leads).reduce((s, l) => s + (+l.value || 0), 0);
export function wonRevenueInMonth(leads, ref = new Date()) {
  return wonLeads(leads).filter((l) => {
    if (!l.wonAt) return false;
    const d = new Date(l.wonAt);
    return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
  }).reduce((s, l) => s + (+l.value || 0), 0);
}
export function conversionRate(leads) {
  const w = wonLeads(leads).length, l = lostLeads(leads).length;
  return w + l === 0 ? 0 : Math.round((w / (w + l)) * 100);
}
export const avgDeal = (leads) => {
  const w = wonLeads(leads);
  return w.length === 0 ? 0 : Math.round(wonRevenue(leads) / w.length);
};
export const dayKey = (d) => {
  const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime();
};
export function classifyDue(dateStr, ref = new Date()) {
  if (!dateStr) return 'none';
  const due = dayKey(dateStr), today = dayKey(ref);
  if (due < today) return 'overdue';
  if (due === today) return 'today';
  return 'upcoming';
}
export function stageSummary(leads, stages) {
  return stages.map((st) => {
    const rows = leads.filter((l) => l.stage === st.id);
    return { ...st, count: rows.length, value: rows.reduce((s, l) => s + (+l.value || 0), 0) };
  });
}
export function sourceReport(leads) {
  const map = {};
  for (const l of leads) {
    map[l.source] ??= { source: l.source, total: 0, won: 0, revenue: 0, pipeline: 0 };
    const r = map[l.source];
    r.total++;
    if (l.stage === 'won') { r.won++; r.revenue += +l.value || 0; }
    if (isOpen(l)) r.pipeline += +l.value || 0;
  }
  return Object.values(map).map((r) => ({ ...r, rate: r.total ? Math.round((r.won / r.total) * 100) : 0 }))
    .sort((a, b) => b.total - a.total);
}
export function repReport(leads, reps) {
  return reps.map((rep) => {
    const mine = leads.filter((l) => l.assignee === rep.id);
    return {
      ...rep, total: mine.length, open: mine.filter(isOpen).length,
      won: wonLeads(mine).length, revenue: wonRevenue(mine),
      pipeline: pipelineValue(mine), rate: conversionRate(mine),
    };
  });
}
export function lostReasons(leads) {
  const map = {};
  for (const l of lostLeads(leads)) {
    const r = l.lostReason || 'Not specified';
    map[r] = (map[r] || 0) + 1;
  }
  return Object.entries(map).map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count);
}
export function moveLead(leads, id, stage, nowIso) {
  return leads.map((l) => l.id !== id ? l : {
    ...l, stage,
    wonAt: stage === 'won' ? (l.wonAt || nowIso) : l.wonAt,
    lostReason: stage === 'lost' ? (l.lostReason || 'Not specified') : l.lostReason,
  });
}
export const validBdPhone = (p) => /^01[3-9]\d{8}$/.test(String(p || '').replace(/[\s-]/g, ''));
export const taka = (n) => '৳' + Math.round(+n || 0).toLocaleString('en-IN');
export function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
