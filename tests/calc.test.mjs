import assert from 'node:assert';
import { pipelineValue, wonRevenue, wonRevenueInMonth, conversionRate, classifyDue, sourceReport, repReport, lostReasons, moveLead, validBdPhone, avgDeal } from '../src/lib/calc.js';
import { seed } from '../src/lib/data.js';

const d = seed();
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok -', name); };

ok('seed has 18 leads across all stages', () => {
  assert.equal(d.leads.length, 18);
  for (const s of ['new','contacted','qualified','proposal','won','lost'])
    assert.ok(d.leads.some((l) => l.stage === s), s);
});
ok('pipeline value excludes won and lost', () => {
  const open = d.leads.filter((l) => !['won','lost'].includes(l.stage));
  assert.equal(pipelineValue(d.leads), open.reduce((s, l) => s + l.value, 0));
  assert.equal(pipelineValue(d.leads), 65000+45000+55000+80000+120000+150000+35000+70000+95000+180000+60000+200000);
});
ok('won revenue and avg deal', () => {
  assert.equal(wonRevenue(d.leads), 75000 + 110000 + 140000);
  assert.equal(avgDeal(d.leads), Math.round(325000 / 3));
});
ok('won revenue this month uses wonAt month', () => {
  const ref = new Date(); ref.setDate(15);
  // seed wonAt are within last 12 days; may cross month boundary early in month, so compare manual
  const manual = d.leads.filter((l) => l.stage === 'won' && new Date(l.wonAt).getMonth() === ref.getMonth() && new Date(l.wonAt).getFullYear() === ref.getFullYear())
    .reduce((s, l) => s + l.value, 0);
  assert.equal(wonRevenueInMonth(d.leads, ref), manual);
});
ok('conversion = won/(won+lost)', () => assert.equal(conversionRate(d.leads), 50));
ok('classifyDue overdue/today/upcoming', () => {
  const ref = new Date('2026-12-26T10:00:00');
  assert.equal(classifyDue('2026-12-25', ref), 'overdue');
  assert.equal(classifyDue('2026-12-26', ref), 'today');
  assert.equal(classifyDue('2026-12-27', ref), 'upcoming');
  assert.equal(classifyDue(null, ref), 'none');
});
ok('source report totals match leads', () => {
  const r = sourceReport(d.leads);
  assert.equal(r.reduce((s, x) => s + x.total, 0), 18);
  assert.equal(r.reduce((s, x) => s + x.won, 0), 3);
});
ok('rep report partitions leads', () => {
  const r = repReport(d.leads, d.reps);
  assert.equal(r.reduce((s, x) => s + x.total, 0), 18);
  assert.equal(r.reduce((s, x) => s + x.revenue, 0), 325000);
});
ok('lost reasons counted', () => {
  const r = lostReasons(d.leads);
  assert.equal(r.reduce((s, x) => s + x.count, 0), 3);
});
ok('moveLead to won sets wonAt and updates pipeline', () => {
  const before = pipelineValue(d.leads);
  const moved = moveLead(d.leads, 'L9', 'won', '2026-12-26');
  assert.equal(pipelineValue(moved), before - 95000);
  assert.equal(moved.find((l) => l.id === 'L9').wonAt, '2026-12-26');
  assert.equal(wonRevenue(moved), 325000 + 95000);
});
ok('BD phone validation', () => {
  assert.ok(validBdPhone('01712345678'));
  assert.ok(!validBdPhone('01212345678'));
  assert.ok(!validBdPhone('0171234567'));
});
console.log(`\n${n} calc test groups passed`);
