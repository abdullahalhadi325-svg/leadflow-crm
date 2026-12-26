import { useEffect, useMemo, useRef, useState } from 'react';
import { seed, SOURCES, SERVICES, LOST_REASONS } from './lib/data.js';
import {
  pipelineValue, wonRevenueInMonth, conversionRate, classifyDue, stageSummary,
  sourceReport, repReport, lostReasons, moveLead, validBdPhone, taka, csvEscape, isOpen, avgDeal, wonRevenue,
} from './lib/calc.js';

const KEY = 'leadflow-crm-v1';
const load = () => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch {} return seed(); };
const todayStr = () => { const x = new Date(); x.setHours(12,0,0,0); return x.toISOString().slice(0,10); };
const fmtDate = (s) => s ? new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—';

const T = {
  en: { dashboard:'Dashboard', pipeline:'Pipeline', tasks:'Tasks', reports:'Reports', team:'Team', settings:'Settings', more:'More', addLead:'Add lead', followToday:'Follow-ups today', overdue:'Overdue', pipelineValue:'Pipeline value', wonMonth:'Won this month', conversion:'Conversion', sample:'Sample data', reset:'Reset', tour:'Guided tour' },
  bn: { dashboard:'ড্যাশবোর্ড', pipeline:'Pipeline', tasks:'কাজ', reports:'রিপোর্ট', team:'টিম', settings:'সেটিংস', more:'আরো', addLead:'Lead যোগ করো', followToday:'আজকের follow-up', overdue:'দেরি হয়েছে', pipelineValue:'Pipeline-এর মূল্য', wonMonth:'এ মাসে জিতেছি', conversion:'Conversion', sample:'নমুনা তথ্য', reset:'Reset', tour:'Guided tour' },
};

const I = ({ d, s = 20, w = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
);
const ICONS = {
  home:'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z', pipe:'M4 4v16M4 8h5M4 14h8M20 4v16M15 10h5M12 18h8',
  task:'M9 6h11M9 12h11M9 18h11M4 5l1 1 2-2M4 11l1 1 2-2M4 17l1 1 2-2',
  chart:'M4 20V10M10 20V4M16 20v-8M22 20H2', users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  plus:'M12 5v14M5 12h14', dots:'M5 12h.01M12 12h.01M19 12h.01', search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  phone:'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.7a2 2 0 0 1 1.6 1.9z',
  check:'M20 6 9 17l-5-5', x:'M18 6 6 18M6 6l12 12', copy:'M8 8h12v12H8zM4 4h12v12', cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  arrow:'M5 12h14M13 6l6 6-6 6', flame:'M12 22c4 0 7-2.7 7-6.5 0-3-2-5.5-3.5-7C14 6.5 13 4.5 13 2c-3 2-5 5-5 8-1-.5-1.8-1.4-2.3-2.5C5 9 5 11 5 13c0 5 3 9 7 9z',
  trophy:'M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4',
  msg:'M21 11.5a8.4 8.4 0 0 1-8.5 8.4c-1.5 0-3-.4-4.2-1.1L3 20l1.2-5.1A8.4 8.4 0 1 1 21 11.5z',
};
const Icon = ({ n, s }) => <I d={ICONS[n]} s={s}/>;

function Avatar({ rep, size = 30 }) {
  if (!rep) return null;
  return <span className="inline-flex items-center justify-center rounded-full text-white font-bold shrink-0" style={{ width: size, height: size, background: rep.color, fontSize: size * 0.36 }}>{rep.initials}</span>;
}
function Badge({ children, tone = 'sand' }) {
  const tones = { sand:'bg-cream text-muted', coral:'bg-coralbg text-coraldeep', good:'bg-green-50 text-good', bad:'bg-red-50 text-bad', warn:'bg-amber-50 text-warn', dark:'bg-graphite text-white' };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tones[tone]}`}>{children}</span>;
}
function dueBadge(lead) {
  if (!isOpen(lead) || !lead.followUp) return null;
  const c = classifyDue(lead.followUp);
  if (c === 'overdue') return <Badge tone="bad">Overdue · {fmtDate(lead.followUp)}</Badge>;
  if (c === 'today') return <Badge tone="warn">Today</Badge>;
  return <Badge>{fmtDate(lead.followUp)}</Badge>;
}
function Sheet({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <button aria-label="Close" className="absolute inset-0 bg-graphite/55 fadein" onClick={onClose}/>
      <div className={`sheetup relative w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-[92dvh] flex flex-col bg-card rounded-t-[26px] sm:rounded-[26px] shadow-2xl`}>
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-line">
          <div className="w-10 h-1.5 rounded-full bg-sand absolute top-2 left-1/2 -translate-x-1/2 sm:hidden"/>
          <h3 className="font-extrabold text-lg mt-1 sm:mt-0">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-full bg-cream flex items-center justify-center"><Icon n="x" s={18}/></button>
        </div>
        <div className="sheet-scroll px-5 py-4 safe-b">{children}</div>
      </div>
    </div>
  );
}
const inputCls = 'w-full min-h-[52px] rounded-2xl border border-line bg-white px-4 py-3 outline-none focus:border-coral focus:ring-2 focus:ring-coralbg';
const labelCls = 'block text-[13px] font-bold text-muted mb-1.5';
function Field({ label, children }) { return <label className="block mb-4"><span className={labelCls}>{label}</span>{children}</label>; }

export default function App() {
  const [data, setData] = useState(load);
  const [role, setRole] = useState(null); // null=landing, owner, rep
  const [view, setView] = useState('dashboard');
  const [leadId, setLeadId] = useState(null);
  const [sheet, setSheet] = useState(null); // addLead | move | task | more | lost | wa
  const [toast, setToast] = useState('');
  const [lang, setLang] = useState('en');
  const [tourOpen, setTourOpen] = useState(false);
  const t = T[lang];
  const toastTimer = useRef(null);
  const showToast = (m) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 3400); };

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }, [data]);
  const update = (fn) => setData((d) => fn(structuredClone(d)));
  const reset = () => { setData(seed()); setLeadId(null); setSheet(null); showToast(lang === 'bn' ? 'Demo reset হয়েছে, নমুনা তথ্য ফিরেছে' : 'Demo reset — sample data restored'); };

  const myRepId = 'arif';
  const visibleLeads = useMemo(() => role === 'rep' ? data.leads.filter((l) => l.assignee === myRepId) : data.leads, [data, role]);
  const repOf = (id) => data.reps.find((r) => r.id === id);
  const stageName = (id) => { const s = data.stages.find((x) => x.id === id); return s ? (lang === 'bn' ? s.bn : s.name) : id; };

  const logActivity = (d, text) => { d.activity = [{ text, at: todayStr() }, ...(d.activity || [])].slice(0, 30); };
  const addTimeline = (lead, type, text) => { lead.timeline = [{ type, text, at: todayStr() }, ...(lead.timeline || [])]; };

  function doMove(id, stage, reason) {
    update((d) => {
      const before = d.leads.find((l) => l.id === id);
      d.leads = moveLead(d.leads, id, stage, todayStr());
      const lead = d.leads.find((l) => l.id === id);
      if (stage === 'lost' && reason) lead.lostReason = reason;
      addTimeline(lead, 'stage', `Moved ${before.stage} → ${stage}${reason ? ' (' + reason + ')' : ''}`);
      logActivity(d, `${lead.business} moved to ${stage}`);
      if (d.tour.added === id && stage === 'proposal') d.tour.proposal = true;
      if (d.tour.added === id && stage === 'won') d.tour.won = true;
      return d;
    });
    const lead = data.leads.find((l) => l.id === id);
    showToast(stage === 'won' ? `Won! ${lead?.business} · ${taka(lead?.value)} revenue যোগ হলো` : `${lead?.business} → ${stageName(stage)}`);
  }
  function go(v) {
    setView(v); setSheet(null);
    if ((v === 'dashboard' || v === 'reports') && data.tour.won) update((d) => { d.tour.viewed = true; return d; });
    window.scrollTo({ top: 0 });
  }
  const tourSteps = [
    { done: !!data.tour.added, label: lang === 'bn' ? 'নতুন lead যোগ করো (+ button)' : 'Add a new lead (+ button)' },
    { done: data.tour.assigned, label: lang === 'bn' ? 'Lead-এ rep assign আর follow-up বসাও' : 'Assign a rep + set follow-up' },
    { done: data.tour.proposal, label: lang === 'bn' ? 'Lead-টা Proposal stage-এ নাও' : 'Move it to Proposal stage' },
    { done: data.tour.won, label: lang === 'bn' ? 'Won করো' : 'Mark it Won' },
    { done: data.tour.viewed, label: lang === 'bn' ? 'Dashboard/Report-এ revenue বদল দেখো' : 'See revenue change on Dashboard/Reports' },
  ];
  const tourDone = tourSteps.filter((s) => s.done).length;

  const ctx = { data, update, role, lang, t, showToast, go, setLeadId, setSheet, doMove, repOf, stageName, visibleLeads, logActivity, addTimeline, reset, setLang, setRole };

  return (
    <div className="min-h-dvh">
      {role === null
        ? <Landing ctx={ctx}/>
        : <Shell ctx={ctx} view={view} tourSteps={tourSteps} tourDone={tourDone} tourOpen={tourOpen} setTourOpen={setTourOpen}/>}
      {leadId && role && <LeadDetail ctx={ctx} id={leadId} onClose={() => setLeadId(null)}/>}
      {sheet?.type === 'addLead' && <AddLeadSheet ctx={ctx} onClose={() => setSheet(null)}/>}
      {sheet?.type === 'move' && <MoveSheet ctx={ctx} leadId={sheet.leadId} onClose={() => setSheet(null)}/>}
      {sheet?.type === 'lost' && <LostSheet ctx={ctx} leadId={sheet.leadId} onClose={() => setSheet(null)}/>}
      {sheet?.type === 'task' && <TaskSheet ctx={ctx} leadId={sheet.leadId} onClose={() => setSheet(null)}/>}
      {sheet?.type === 'more' && <MoreSheet ctx={ctx} onClose={() => setSheet(null)}/>}
      {toast && <div className="toastin fixed bottom-24 sm:bottom-8 left-1/2 z-[60] -translate-x-1/2 bg-graphite text-white font-bold text-sm rounded-2xl px-5 py-3.5 shadow-2xl max-w-[92vw] text-center">{toast}</div>}
    </div>
  );
}

function ConceptBar({ ctx, dark }) {
  const { lang, setLang, reset, setSheet, role } = ctx;
  return (
    <div className={`${dark ? 'bg-graphite text-white' : 'bg-graphite text-white'} px-4 sm:px-8 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px]`}>
      <span className="font-extrabold text-coral">Concept Project · Sample data</span>
      <span>Concept demo by <a className="underline font-bold" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></span>
      <span className="hidden md:inline text-white/60">Changes stay in this browser</span>
      <span className="ml-auto flex items-center gap-2">
        <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} className="min-h-[36px] px-3.5 rounded-full bg-white/10 font-bold">{lang === 'en' ? 'বাংলা' : 'English'}</button>
        <button onClick={reset} className="min-h-[36px] px-3.5 rounded-full bg-white text-graphite font-extrabold">Reset</button>
      </span>
    </div>
  );
}

function Landing({ ctx }) {
  const { data, setRole, lang } = ctx;
  const open = data.leads.filter(isOpen).slice(0, 6);
  const cols = data.stages.filter((s) => ['new','qualified','proposal'].includes(s.id));
  return (
    <div>
      <ConceptBar ctx={ctx}/>
      <header className="px-4 sm:px-8 py-4 flex items-center gap-3 max-w-7xl mx-auto">
        <span className="w-11 h-11 rounded-2xl bg-graphite text-coral flex items-center justify-center font-black text-xl">L</span>
        <span className="font-black text-[22px] tracking-tight">LeadFlow <span className="text-coraldeep">CRM</span></span>
        <span className="ml-auto hidden sm:flex gap-2">
          <button onClick={() => setRole('rep')} className="min-h-[48px] px-5 rounded-full border-2 border-graphite font-extrabold">Sales Rep demo</button>
          <button onClick={() => setRole('owner')} className="min-h-[48px] px-5 rounded-full bg-coraldeep text-white font-extrabold">Owner demo ঢুকো</button>
        </span>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pb-16">
        <section className="rise grid lg:grid-cols-2 gap-8 items-center py-6 sm:py-12">
          <div>
            <Badge tone="coral">Agency ও service team-এর জন্য</Badge>
            <h1 className="text-[40px] sm:text-[56px] leading-[1.08] font-black tracking-tight mt-4">Lead আসে,<br/>follow-up <span className="text-coraldeep">হারায় না।</span></h1>
            <p className="text-muted text-[17px] mt-4 max-w-lg">Facebook, referral, website — সব lead এক pipeline-এ। কার follow-up আজ, কারটা overdue, কোন deal কত টাকার — এক নজরে। এটা কোনো সাধারণ website না, চলমান CRM system-এর concept demo।</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <button onClick={() => setRole('owner')} className="min-h-[56px] px-7 rounded-full bg-graphite text-white font-extrabold inline-flex items-center gap-2">Owner হিসেবে demo দেখো <Icon n="arrow" s={18}/></button>
              <button onClick={() => setRole('rep')} className="min-h-[56px] px-7 rounded-full bg-white border border-line font-extrabold">Sales Rep view</button>
            </div>
            <p className="text-sm text-muted mt-4">Concept demo by <a className="underline font-bold text-ink" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a> · ভেতরের lead ও সংখ্যা নমুনা, কোনো আসল client নয়</p>
          </div>
          <div className="bg-graphite ring-motif rounded-[28px] p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center justify-between text-white mb-3 px-1">
              <span className="font-extrabold">Pipeline · Sample data</span>
              <Badge tone="coral">{taka(pipelineValue(data.leads))} open</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {cols.map((st) => (
                <div key={st.id} className="bg-white/[.06] rounded-2xl p-2.5 min-h-[190px]">
                  <p className="text-white/80 text-[11px] font-extrabold uppercase tracking-wide mb-2">{st.name}</p>
                  {data.leads.filter((l) => l.stage === st.id).slice(0, 2).map((l) => (
                    <div key={l.id} className="bg-card rounded-xl p-2.5 mb-2">
                      <p className="font-extrabold text-[12.5px] leading-tight">{l.business}</p>
                      <p className="text-coraldeep font-extrabold text-[12.5px] mt-1">{taka(l.value)}</p>
                      <p className="text-faint text-[11px]">{l.source}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex gap-2.5 mt-3">
              <div className="flex-1 bg-white/[.06] rounded-2xl p-3 text-white"><p className="text-white/60 text-[11px] font-bold">CONVERSION</p><p className="font-black text-xl">{conversionRate(data.leads)}%</p></div>
              <div className="flex-1 bg-white/[.06] rounded-2xl p-3 text-white"><p className="text-white/60 text-[11px] font-bold">WON THIS MONTH</p><p className="font-black text-xl">{taka(wonRevenueInMonth(data.leads))}</p></div>
            </div>
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-4 py-4">
          {[
            ['flame', 'Overdue follow-up চোখে পড়ে', 'আজ কারে call করতে হবে, কারটা দেরি — dashboard খুললেই লাল badge-এ দেখা যায়।'],
            ['msg', 'WhatsApp template এক tap-এ', 'Lead-এর নাম আর service বসানো Bangla/English message copy করে পাঠাও, টাইপ করতে হয় না।'],
            ['chart', 'Source অনুযায়ী report', 'Facebook নাকি referral — কোন source থেকে আসল deal আসে, সংখ্যায় প্রমাণ।'],
          ].map(([icon, title, body]) => (
            <article key={title} className="card-hover bg-card border border-line rounded-[24px] p-6">
              <span className="w-12 h-12 rounded-2xl bg-coralbg text-coraldeep flex items-center justify-center"><Icon n={icon} s={22}/></span>
              <h3 className="font-extrabold text-lg mt-4">{title}</h3>
              <p className="text-muted mt-1.5">{body}</p>
            </article>
          ))}
        </section>

        <section className="py-10">
          <h2 className="text-3xl font-black tracking-tight">Concept pricing</h2>
          <p className="text-muted mt-1">নমুনা plan — আসল দাম কাজ অনুযায়ী ঠিক হয়।</p>
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            {[['Starter', '৳999', '1 user · pipeline · follow-up task'], ['Team', '৳2,499', '5 user · reports · WhatsApp template'], ['Agency', '৳4,999', 'Unlimited user · custom stage · priority support']].map(([name, price, feat], i) => (
              <article key={name} className={`rounded-[24px] p-6 border ${i === 1 ? 'bg-graphite text-white border-graphite shadow-2xl' : 'bg-card border-line'}`}>
                <p className="font-extrabold">{name}</p>
                <p className="text-4xl font-black mt-2">{price}<span className="text-base font-bold opacity-60">/মাস</span></p>
                <p className={`mt-2 ${i === 1 ? 'text-white/70' : 'text-muted'}`}>{feat}</p>
                <button onClick={() => setRole('owner')} className={`mt-5 min-h-[52px] w-full rounded-full font-extrabold ${i === 1 ? 'bg-coral text-white' : 'bg-cream'}`}>Demo-তে দেখো</button>
              </article>
            ))}
          </div>
        </section>

        <section className="py-4 max-w-3xl">
          <h2 className="text-3xl font-black tracking-tight mb-4">সাধারণ প্রশ্ন</h2>
          {[['এটা কি আসল product?', 'না, এটা portfolio concept demo। ভেতরের lead, সংখ্যা সব নমুনা। Production version-এ আসল backend, login আর payment বসবে।'],
            ['Mobile-এ চলবে?', 'হ্যাঁ, mobile-first বানানো। Bottom navigation, বড় button, এক হাতে pipeline চালানো যায়। Desktop-এ Kanban drag-and-drop আছে।'],
            ['আমার business-এর জন্য বানানো যাবে?', 'যাবে। Stage, source, service — সব নিজের মতো সাজানো যায়। Demo-র Settings-এ stage বদলে দেখতে পারো।']].map(([q, a]) => (
            <details key={q} className="bg-card border border-line rounded-2xl px-5 py-4 mb-3">
              <summary className="font-extrabold cursor-pointer min-h-[32px]">{q}</summary>
              <p className="text-muted mt-2">{a}</p>
            </details>
          ))}
        </section>
        <footer className="border-t border-line mt-10 pt-6 pb-4 flex flex-wrap gap-3 items-center justify-between text-sm text-muted">
          <span>LeadFlow CRM · Concept Project · Sample data</span>
          <span>Designed &amp; Developed by <a className="underline font-extrabold text-ink" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></span>
        </footer>
      </main>
    </div>
  );
}

function Shell({ ctx, view, tourSteps, tourDone, tourOpen, setTourOpen }) {
  const { data, role, t, go, setSheet, setRole, lang } = ctx;
  const nav = [
    ['dashboard', 'home', t.dashboard], ['pipeline', 'pipe', t.pipeline], ['tasks', 'task', t.tasks],
    ...(role === 'owner' ? [['reports', 'chart', t.reports], ['team', 'users', t.team], ['settings', 'gear', t.settings]] : []),
  ];
  const overdueCount = ctx.visibleLeads.filter((l) => isOpen(l) && classifyDue(l.followUp) === 'overdue').length;
  return (
    <div className="lg:flex min-h-dvh">
      <aside className="hidden lg:flex flex-col w-[264px] shrink-0 bg-graphite text-white sticky top-0 h-dvh p-5">
        <div className="flex items-center gap-3 px-1">
          <span className="w-11 h-11 rounded-2xl bg-coral text-white flex items-center justify-center font-black text-xl">L</span>
          <div><p className="font-black text-lg leading-none">LeadFlow CRM</p><p className="text-white/50 text-xs mt-1">{data.workspace}</p></div>
        </div>
        <button onClick={() => setSheet({ type: 'addLead' })} className="mt-6 min-h-[52px] rounded-2xl bg-coraldeep text-white font-extrabold flex items-center justify-center gap-2"><Icon n="plus" s={18}/> {t.addLead}</button>
        <nav className="mt-5 space-y-1">
          {nav.map(([v, icon, label]) => (
            <button key={v} onClick={() => go(v)} className={`nav-hover w-full min-h-[52px] rounded-2xl px-4 flex items-center gap-3 font-bold text-left ${view === v ? 'bg-coraldeep text-white shadow-lg' : 'text-white/85'}`}>
              <Icon n={icon} s={20}/> {label}
              {v === 'tasks' && overdueCount > 0 && <span className="ml-auto bg-coral text-white text-[11px] font-black rounded-full px-2 py-0.5">{overdueCount}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-5 border-t border-white/10">
          <p className="text-white/60 text-sm font-bold">{role === 'owner' ? 'Owner / Admin' : 'Sales Rep · Arif Chowdhury'}</p>
          <button onClick={() => setRole(null)} className="text-coral font-extrabold text-sm underline mt-1 min-h-[36px]">Landing-এ ফিরো</button>
          <p className="text-white/50 text-[12.5px] mt-3 leading-relaxed">Designed &amp; Developed by<br/><a className="underline font-bold text-white" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></p>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <ConceptBar ctx={ctx}/>
        <header className="lg:hidden px-4 pt-3 pb-1 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-graphite text-coral flex items-center justify-center font-black">L</span>
          <div className="min-w-0">
            <p className="font-black leading-none truncate">{view === 'dashboard' ? t.dashboard : view === 'pipeline' ? t.pipeline : view === 'tasks' ? t.tasks : view === 'reports' ? t.reports : view === 'team' ? t.team : t.settings}</p>
            <p className="text-muted text-xs mt-0.5 truncate">LeadFlow · {role === 'owner' ? 'Owner' : 'Sales Rep'}</p>
          </div>
          <button onClick={() => setRole(null)} className="ml-auto min-h-[44px] px-4 rounded-full bg-cream font-extrabold text-sm">Landing</button>
        </header>
        <main className="px-4 sm:px-8 py-4 pb-32 lg:pb-12 max-w-7xl mx-auto w-full">
          <div className="bg-cream/70 border border-line rounded-2xl px-4 py-3 mb-5">
            <button onClick={() => setTourOpen(!tourOpen)} className="w-full flex items-center gap-3 min-h-[36px] text-left">
              <span className="w-9 h-9 rounded-xl bg-coralbg text-coraldeep flex items-center justify-center shrink-0"><Icon n="check" s={17}/></span>
              <span className="font-extrabold">{t.tour} · {tourDone}/5</span>
              <span className="flex-1 h-2 rounded-full bg-sand overflow-hidden"><span className="block h-full bg-coral rounded-full transition-all" style={{ width: (tourDone / 5 * 100) + '%' }}/></span>
              <span className="font-black text-muted">{tourOpen ? '−' : '+'}</span>
            </button>
            {tourOpen && <ol className="mt-3 space-y-2">{tourSteps.map((s, i) => (
              <li key={i} className={`flex gap-2.5 items-center text-sm font-semibold ${s.done ? 'text-good line-through' : ''}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${s.done ? 'bg-good text-white' : 'bg-white border border-line'}`}>{s.done ? '✓' : i + 1}</span>{s.label}
              </li>))}</ol>}
          </div>
          {view === 'dashboard' && <Dashboard ctx={ctx}/>}
          {view === 'pipeline' && <Pipeline ctx={ctx}/>}
          {view === 'tasks' && <Tasks ctx={ctx}/>}
          {view === 'reports' && role === 'owner' && <Reports ctx={ctx}/>}
          {view === 'team' && role === 'owner' && <Team ctx={ctx}/>}
          {view === 'settings' && role === 'owner' && <Settings ctx={ctx}/>}
          <footer className="mt-10 text-sm text-muted flex flex-wrap gap-2 justify-between border-t border-line pt-5">
            <span>LeadFlow CRM · Concept Project · {t.sample}</span>
            <span>Designed &amp; Developed by <a className="underline font-extrabold text-ink" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></span>
          </footer>
        </main>
      </div>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-line safe-b">
        <div className="grid grid-cols-5 px-2 pt-1.5 pb-1">
          {[['dashboard','home',t.dashboard],['pipeline','pipe',t.pipeline]].map(([v, icon, label]) => (
            <button key={v} onClick={() => go(v)} className={`min-h-[56px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${view === v ? 'text-coraldeep' : 'text-muted'}`}><Icon n={icon} s={22}/>{label}</button>
          ))}
          <div className="flex items-start justify-center">
            <button onClick={() => setSheet({ type: 'addLead' })} aria-label={t.addLead} className="w-[58px] h-[58px] -mt-6 rounded-full bg-coraldeep text-white shadow-xl shadow-coral/40 flex items-center justify-center border-4 border-bg"><Icon n="plus" s={26}/></button>
          </div>
          <button onClick={() => go('tasks')} className={`relative min-h-[56px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${view === 'tasks' ? 'text-coraldeep' : 'text-muted'}`}>
            <Icon n="task" s={22}/>{t.tasks}
            {overdueCount > 0 && <span className="absolute top-1 right-3 bg-coral text-white text-[10px] font-black rounded-full px-1.5 py-px">{overdueCount}</span>}
          </button>
          <button onClick={() => setSheet({ type: 'more' })} className="min-h-[56px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold text-muted"><Icon n="dots" s={22}/>{t.more}</button>
        </div>
      </nav>
    </div>
  );
}

function MoreSheet({ ctx, onClose }) {
  const { role, t, go, setRole } = ctx;
  const items = role === 'owner'
    ? [['reports','chart',t.reports],['team','users',t.team],['settings','gear',t.settings]]
    : [['pipeline','pipe',t.pipeline],['tasks','task',t.tasks]];
  return (
    <Sheet title={t.more} onClose={onClose}>
      <div className="space-y-2">
        {items.map(([v, icon, label]) => (
          <button key={v} onClick={() => go(v)} className="w-full min-h-[60px] rounded-2xl bg-cream/70 px-4 flex items-center gap-3 font-extrabold text-left"><Icon n={icon} s={21}/>{label}</button>
        ))}
        <button onClick={() => { onClose(); setRole(null); }} className="w-full min-h-[60px] rounded-2xl bg-graphite text-white px-4 flex items-center gap-3 font-extrabold text-left"><Icon n="home" s={21}/>Landing page</button>
        <p className="text-sm text-muted pt-3">Designed &amp; Developed by <a className="underline font-extrabold text-ink" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></p>
      </div>
    </Sheet>
  );
}

function Dashboard({ ctx }) {
  const { data, visibleLeads, t, go, setLeadId, repOf, lang } = ctx;
  const leads = visibleLeads;
  const today = leads.filter((l) => isOpen(l) && classifyDue(l.followUp) === 'today');
  const overdue = leads.filter((l) => isOpen(l) && classifyDue(l.followUp) === 'overdue');
  const stages = stageSummary(leads, data.stages);
  const maxStage = Math.max(1, ...stages.map((s) => s.count));
  const sources = sourceReport(leads);
  const maxSource = Math.max(1, ...sources.map((s) => s.total));
  return (
    <div className="rise">
      <section className="bg-graphite ring-motif text-white rounded-[28px] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-white/60 font-bold text-sm">{t.pipelineValue} · {t.sample}</p>
            <p className="text-[42px] sm:text-[54px] font-black leading-none mt-2">{taka(pipelineValue(leads))}</p>
            <p className="text-white/70 mt-2 font-semibold">{leads.filter(isOpen).length} open lead · {t.conversion} {conversionRate(leads)}%</p>
          </div>
          <Badge tone="coral">{t.sample}</Badge>
        </div>
        <div className="grid grid-cols-3 gap-2.5 mt-6">
          <div className="bg-white/[.07] rounded-2xl p-3.5"><p className="text-white/55 text-[11px] font-extrabold uppercase">{t.wonMonth}</p><p className="font-black text-lg sm:text-2xl mt-1">{taka(wonRevenueInMonth(leads))}</p></div>
          <div className="bg-white/[.07] rounded-2xl p-3.5"><p className="text-white/55 text-[11px] font-extrabold uppercase">{t.followToday}</p><p className="font-black text-lg sm:text-2xl mt-1">{today.length}</p></div>
          <div className="bg-white/[.07] rounded-2xl p-3.5"><p className="text-coral text-[11px] font-extrabold uppercase">{t.overdue}</p><p className="font-black text-lg sm:text-2xl mt-1 text-coral">{overdue.length}</p></div>
        </div>
      </section>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mt-4">
        {[['plus', t.addLead, () => ctx.setSheet({ type: 'addLead' })], ['pipe', t.pipeline, () => go('pipeline')], ['task', t.tasks, () => go('tasks')], ['chart', ctx.role === 'owner' ? t.reports : t.pipeline, () => go(ctx.role === 'owner' ? 'reports' : 'pipeline')]].map(([icon, label, fn]) => (
          <button key={label} onClick={fn} className="card-hover bg-card border border-line rounded-[22px] py-4 px-1 flex flex-col items-center gap-2 font-extrabold text-[12.5px] sm:text-sm min-h-[92px] justify-center">
            <span className="w-11 h-11 rounded-2xl bg-coralbg text-coraldeep flex items-center justify-center"><Icon n={icon} s={21}/></span>{label}
          </button>
        ))}
      </div>

      {(overdue.length > 0 || today.length > 0) && (
        <section className="mt-6">
          <h3 className="font-black text-xl mb-3">{lang === 'bn' ? 'আজ যাদের follow-up' : "Today's follow-ups"} {overdue.length > 0 && <Badge tone="bad">{overdue.length} overdue</Badge>}</h3>
          <div className="space-y-2.5">
            {[...overdue, ...today].map((l) => <LeadRow key={l.id} ctx={ctx} lead={l}/>)}
          </div>
        </section>
      )}

      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <section className="bg-card border border-line rounded-[24px] p-5">
          <h3 className="font-black text-lg mb-4">Pipeline funnel</h3>
          {stages.map((s) => (
            <div key={s.id} className="mb-3">
              <div className="flex justify-between text-sm font-bold"><span>{lang === 'bn' ? s.bn : s.name}</span><span className="text-muted">{s.count} · {taka(s.value)}</span></div>
              <div className="h-3 rounded-full bg-cream mt-1.5 overflow-hidden"><div className={`h-full rounded-full ${s.id === 'won' ? 'bg-good' : s.id === 'lost' ? 'bg-sand' : 'bg-coral'}`} style={{ width: Math.max(4, s.count / maxStage * 100) + '%' }}/></div>
            </div>
          ))}
        </section>
        <section className="bg-card border border-line rounded-[24px] p-5">
          <h3 className="font-black text-lg mb-4">Lead source</h3>
          {sources.map((s) => (
            <div key={s.source} className="mb-3">
              <div className="flex justify-between text-sm font-bold"><span>{s.source}</span><span className="text-muted">{s.total} lead · {s.won} won</span></div>
              <div className="h-3 rounded-full bg-cream mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-graphite" style={{ width: Math.max(4, s.total / maxSource * 100) + '%' }}/></div>
            </div>
          ))}
          <h4 className="font-black mt-6 mb-2.5">Recent activity</h4>
          <ul className="space-y-2 text-sm text-muted font-semibold">
            {(data.activity || []).slice(0, 4).map((a, i) => <li key={i} className="flex gap-2"><span className="w-2 h-2 rounded-full bg-coral mt-1.5 shrink-0"/><span>{a.text} <span className="text-faint">· {fmtDate(a.at)}</span></span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}

function LeadRow({ ctx, lead }) {
  const rep = ctx.repOf(lead.assignee);
  return (
    <button onClick={() => ctx.setLeadId(lead.id)} className="lead-card w-full bg-card border border-line rounded-[20px] p-4 flex items-center gap-3 text-left min-h-[76px]">
      <Avatar rep={rep} size={42}/>
      <span className="flex-1 min-w-0">
        <span className="block font-extrabold truncate">{lead.business}</span>
        <span className="block text-muted text-[13px] font-semibold truncate">{lead.service} · {lead.source}</span>
      </span>
      <span className="text-right shrink-0">
        <span className="block font-black">{taka(lead.value)}</span>
        {dueBadge(lead)}
      </span>
    </button>
  );
}

function LeadCard({ ctx, lead, draggable }) {
  const rep = ctx.repOf(lead.assignee);
  return (
    <article
      draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', lead.id); e.dataTransfer.effectAllowed = 'move'; }}
      className="lead-card bg-card border border-line rounded-[18px] p-3.5 mb-2.5 cursor-grab active:cursor-grabbing"
    >
      <button onClick={() => ctx.setLeadId(lead.id)} className="w-full text-left">
        <p className="font-extrabold leading-tight">{lead.business}</p>
        <p className="text-muted text-[12.5px] font-semibold mt-0.5">{lead.contact} · {lead.service}</p>
        <div className="flex items-center gap-2 mt-2.5 flex-wrap">
          <span className="font-black text-coraldeep">{taka(lead.value)}</span>
          <Badge>{lead.source}</Badge>
          {dueBadge(lead)}
          <span className="ml-auto"><Avatar rep={rep} size={26}/></span>
        </div>
      </button>
      <button onClick={() => ctx.setSheet({ type: 'move', leadId: lead.id })} className="lg:hidden mt-2.5 w-full min-h-[44px] rounded-xl bg-cream font-extrabold text-sm">Stage বদলাও</button>
    </article>
  );
}

function Pipeline({ ctx }) {
  const { data, visibleLeads, lang } = ctx;
  const [q, setQ] = useState('');
  const [fRep, setFRep] = useState('all');
  const [fSource, setFSource] = useState('all');
  const [tab, setTab] = useState('new');
  const [over, setOver] = useState(null);
  const filtered = visibleLeads.filter((l) =>
    (fRep === 'all' || l.assignee === fRep) &&
    (fSource === 'all' || l.source === fSource) &&
    (l.business + l.contact + l.service).toLowerCase().includes(q.toLowerCase()));
  const byStage = (id) => filtered.filter((l) => l.stage === id);
  return (
    <div className="rise">
      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <label className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-faint"><Icon n="search" s={19}/></span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Business, contact, service খোঁজো…" className={inputCls + ' pl-11 rounded-full'}/>
        </label>
        <div className="flex gap-2.5">
          <select aria-label="Filter by rep" value={fRep} onChange={(e) => setFRep(e.target.value)} className="min-h-[52px] rounded-full border border-line bg-white px-4 font-bold flex-1 sm:flex-none">
            <option value="all">সব rep</option>{data.reps.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select aria-label="Filter by source" value={fSource} onChange={(e) => setFSource(e.target.value)} className="min-h-[52px] rounded-full border border-line bg-white px-4 font-bold flex-1 sm:flex-none">
            <option value="all">সব source</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="lg:hidden">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
          {data.stages.map((s) => (
            <button key={s.id} onClick={() => setTab(s.id)} className={`shrink-0 min-h-[48px] px-4 rounded-full font-extrabold text-sm ${tab === s.id ? 'bg-graphite text-white' : 'bg-card border border-line'}`}>
              {lang === 'bn' ? s.bn : s.name} · {byStage(s.id).length}
            </button>
          ))}
        </div>
        <p className="text-muted font-bold text-sm my-3">{taka(byStage(tab).reduce((s, l) => s + l.value, 0))} এই stage-এ</p>
        {byStage(tab).length === 0
          ? <div className="bg-card border border-dashed border-line rounded-[24px] p-10 text-center text-muted font-bold">এই stage-এ কোনো lead নেই</div>
          : byStage(tab).map((l) => <LeadCard key={l.id} ctx={ctx} lead={l}/>)}
      </div>

      <div className="hidden lg:grid gap-3" style={{ gridTemplateColumns: `repeat(${data.stages.length}, minmax(0, 1fr))` }}>
        {data.stages.map((s) => (
          <section key={s.id}
            onDragOver={(e) => { e.preventDefault(); setOver(s.id); }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) ctx.doMove(id, s.id); }}
            className={`rounded-[22px] p-3 min-h-[420px] transition-colors ${over === s.id ? 'drag-over' : 'bg-cream/60'}`}>
            <header className="flex items-center justify-between px-1.5 py-2">
              <h3 className="font-black text-sm">{lang === 'bn' ? s.bn : s.name}</h3>
              <Badge tone={s.id === 'won' ? 'good' : s.id === 'lost' ? 'sand' : 'coral'}>{byStage(s.id).length}</Badge>
            </header>
            <p className="text-muted text-xs font-bold px-1.5 pb-2.5">{taka(byStage(s.id).reduce((a, l) => a + l.value, 0))}</p>
            {byStage(s.id).map((l) => <LeadCard key={l.id} ctx={ctx} lead={l} draggable/>)}
            {byStage(s.id).length === 0 && <p className="text-faint text-sm font-bold text-center py-8">Lead টেনে এখানে ছাড়ো</p>}
          </section>
        ))}
      </div>
      <p className="hidden lg:block text-muted text-sm font-semibold mt-3">Desktop-এ card drag করে stage বদলানো যায়। Mobile-এ প্রতিটা card-এ Stage বদলাও button আছে।</p>
    </div>
  );
}

function LeadDetail({ ctx, id, onClose }) {
  const { data, update, repOf, stageName, showToast, lang } = ctx;
  const lead = data.leads.find((l) => l.id === id);
  const [note, setNote] = useState('');
  const [waLang, setWaLang] = useState('bn');
  if (!lead) return null;
  const rep = repOf(lead.assignee);
  const patch = (fn, msg) => { update((d) => { const l = d.leads.find((x) => x.id === id); fn(l, d); return d; }); if (msg) showToast(msg); };
  const waText = waLang === 'bn'
    ? `আসসালামু আলাইকুম ${lead.contact} ভাই/আপা, আমি LeadFlow demo workspace থেকে বলছি। ${lead.business}-এর জন্য ${lead.service} নিয়ে কথা হয়েছিল। আপনার সুবিধামতো সময়ে ১০ মিনিট কথা বলা যাবে কি? ধন্যবাদ।`
    : `Hello ${lead.contact}, following up from our demo workspace about ${lead.service} for ${lead.business}. Would a short 10-minute call work for you today? Thank you.`;
  const copyWa = async () => {
    try { await navigator.clipboard.writeText(waText); showToast('WhatsApp message copy হয়েছে — paste করে পাঠাও'); }
    catch { showToast('Copy হয়নি, message-টা select করে copy করো'); }
    patch((l) => ctx.addTimeline(l, 'whatsapp', 'WhatsApp template copied'));
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <button aria-label="Close" className="absolute inset-0 bg-graphite/55 fadein" onClick={onClose}/>
      <div className="sheetup relative w-full sm:max-w-2xl max-h-[94dvh] flex flex-col bg-bg rounded-t-[26px] sm:rounded-[26px] shadow-2xl overflow-hidden">
        <div className="bg-graphite ring-motif text-white px-5 pt-6 pb-5 relative">
          <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"><Icon n="x" s={18}/></button>
          <Badge tone="coral">{stageName(lead.stage)}</Badge>
          <h3 className="text-[26px] font-black leading-tight mt-2.5 pr-12">{lead.business}</h3>
          <p className="text-white/70 font-semibold mt-1">{lead.contact} · {lead.phone} · {lead.source}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="bg-white/[.08] rounded-2xl px-3.5 py-2 font-extrabold">{taka(lead.value)}</span>
            <span className="bg-white/[.08] rounded-2xl px-3.5 py-2 font-bold">{lead.service}</span>
            <span className="bg-white/[.08] rounded-2xl px-3.5 py-2 font-bold inline-flex items-center gap-2"><Avatar rep={rep} size={22}/>{rep?.name}</span>
          </div>
        </div>
        <div className="sheet-scroll px-5 py-5 safe-b">
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={() => patch((l) => ctx.addTimeline(l, 'call', 'Call logged — কথা হয়েছে'), 'Call log যোগ হয়েছে')} className="min-h-[54px] rounded-2xl bg-graphite text-white font-extrabold flex items-center justify-center gap-2"><Icon n="phone" s={18}/>Call log</button>
            <button onClick={copyWa} className="min-h-[54px] rounded-2xl bg-good text-white font-extrabold flex items-center justify-center gap-2"><Icon n="copy" s={18}/>WhatsApp copy</button>
            <button onClick={() => ctx.setSheet({ type: 'task', leadId: lead.id })} className="min-h-[54px] rounded-2xl bg-cream font-extrabold flex items-center justify-center gap-2"><Icon n="cal" s={18}/>Follow-up task</button>
            <button onClick={() => ctx.setSheet({ type: 'move', leadId: lead.id })} className="min-h-[54px] rounded-2xl bg-cream font-extrabold flex items-center justify-center gap-2"><Icon n="pipe" s={18}/>Stage বদলাও</button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            <Field label="Assign rep">
              <select value={lead.assignee} onChange={(e) => patch((l, d) => { l.assignee = e.target.value; ctx.addTimeline(l, 'assign', `Assigned to ${repOf(e.target.value)?.name}`); if (d.tour.added === lead.id && l.followUp) d.tour.assigned = true; }, 'Rep assign হয়েছে')} className={inputCls}>
                {data.reps.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </Field>
            <Field label="Next follow-up">
              <input type="date" value={lead.followUp || ''} onChange={(e) => patch((l, d) => { l.followUp = e.target.value || null; ctx.addTimeline(l, 'followup', `Follow-up set ${fmtDate(e.target.value)}`); if (d.tour.added === lead.id) d.tour.assigned = true; }, 'Follow-up বসানো হয়েছে')} className={inputCls}/>
            </Field>
            <Field label="Deal value (৳)">
              <input type="number" min="0" defaultValue={lead.value} onBlur={(e) => patch((l) => { l.value = Math.max(0, +e.target.value || 0); }, 'Deal value update হয়েছে')} className={inputCls}/>
            </Field>
            <Field label="Service">
              <select value={lead.service} onChange={(e) => patch((l) => { l.service = e.target.value; }, 'Service update হয়েছে')} className={inputCls}>
                {SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          <div className="bg-card border border-line rounded-[22px] p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-black">WhatsApp template</h4>
              <div className="flex bg-cream rounded-full p-1">
                {['bn','en'].map((x) => <button key={x} onClick={() => setWaLang(x)} className={`min-h-[38px] px-3.5 rounded-full text-sm font-extrabold ${waLang === x ? 'bg-graphite text-white' : ''}`}>{x === 'bn' ? 'বাংলা' : 'English'}</button>)}
              </div>
            </div>
            <p className="text-muted font-semibold mt-3 leading-relaxed">{waText}</p>
            <button onClick={copyWa} className="mt-3 min-h-[50px] px-5 rounded-full bg-good text-white font-extrabold inline-flex items-center gap-2"><Icon n="copy" s={17}/>Copy message</button>
            <p className="text-faint text-xs font-bold mt-2">আসল message পাঠানো হয় না, শুধু copy হয়।</p>
          </div>

          <div className="flex gap-2.5 mt-5">
            <button onClick={() => { ctx.doMove(lead.id, 'won'); }} className="flex-1 min-h-[56px] rounded-2xl bg-good text-white font-black flex items-center justify-center gap-2"><Icon n="trophy" s={19}/>Won করো</button>
            <button onClick={() => ctx.setSheet({ type: 'lost', leadId: lead.id })} className="flex-1 min-h-[56px] rounded-2xl bg-white border-2 border-line font-black text-bad">Lost করো</button>
          </div>
          {lead.stage === 'lost' && <p className="mt-3 font-bold text-bad">Lost reason: {lead.lostReason}</p>}

          <h4 className="font-black text-lg mt-7 mb-3">Timeline</h4>
          <div className="flex gap-2.5">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note লেখো…" className={inputCls + ' flex-1'}/>
            <button disabled={!note.trim()} onClick={() => { patch((l) => ctx.addTimeline(l, 'note', note.trim()), 'Note যোগ হয়েছে'); setNote(''); }} className="min-h-[52px] px-5 rounded-2xl bg-graphite text-white font-extrabold disabled:opacity-40">যোগ</button>
          </div>
          <ol className="mt-4 space-y-0">
            {(lead.timeline || []).map((ev, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex flex-col items-center"><span className="w-3 h-3 rounded-full bg-coral mt-1.5 shrink-0"/>{i < lead.timeline.length - 1 && <span className="w-px flex-1 bg-line"/>}</span>
                <span className="pb-4"><span className="block font-semibold">{ev.text}</span><span className="text-faint text-xs font-bold">{fmtDate(ev.at)} · {ev.type}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Tasks({ ctx }) {
  const { data, update, visibleLeads, showToast, lang } = ctx;
  const leadOf = (id) => data.leads.find((l) => l.id === id);
  const visibleIds = new Set(visibleLeads.map((l) => l.id));
  const tasks = data.tasks.filter((tk) => visibleIds.has(tk.leadId));
  const groups = [
    ['overdue', lang === 'bn' ? 'দেরি হয়েছে' : 'Overdue', 'text-bad'],
    ['today', lang === 'bn' ? 'আজ' : 'Today', 'text-warn'],
    ['upcoming', lang === 'bn' ? 'সামনে' : 'Upcoming', 'text-muted'],
  ];
  const act = (id, fn, msg) => { update((d) => { const tk = d.tasks.find((x) => x.id === id); fn(tk); return d; }); showToast(msg); };
  const snooze = (tk) => { const x = new Date(tk.due + 'T12:00:00'); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10); };
  return (
    <div className="rise">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-2xl font-black">{ctx.t.tasks} · follow-up</h2>
        <button onClick={() => ctx.setSheet({ type: 'task' })} className="min-h-[50px] px-5 rounded-full bg-coraldeep text-white font-extrabold inline-flex items-center gap-2"><Icon n="plus" s={17}/>Task</button>
      </div>
      {groups.map(([key, label, cls]) => {
        const rows = tasks.filter((tk) => !tk.done && classifyDue(tk.due) === key);
        return (
          <section key={key} className="mb-6">
            <h3 className={`font-black text-lg mb-2.5 ${cls}`}>{label} · {rows.length}</h3>
            {rows.length === 0 ? <p className="text-muted font-semibold bg-card border border-dashed border-line rounded-2xl p-5">এখানে কোনো কাজ নেই</p> :
              <div className="space-y-2.5">{rows.map((tk) => {
                const lead = leadOf(tk.leadId);
                return (
                  <article key={tk.id} className="bg-card border border-line rounded-[20px] p-4">
                    <button onClick={() => lead && ctx.setLeadId(lead.id)} className="w-full text-left">
                      <p className="font-extrabold">{tk.title}</p>
                      <p className="text-muted text-sm font-semibold mt-0.5">{lead?.business} · {fmtDate(tk.due)} · {ctx.repOf(lead?.assignee)?.name}</p>
                    </button>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => act(tk.id, (x) => { x.done = true; }, 'Task শেষ, ভালো কাজ')} className="flex-1 min-h-[50px] rounded-xl bg-good text-white font-extrabold inline-flex items-center justify-center gap-2"><Icon n="check" s={17}/>শেষ করো</button>
                      <button onClick={() => act(tk.id, (x) => { x.due = snooze(x); }, 'কাল পর্যন্ত পেছানো হয়েছে')} className="flex-1 min-h-[50px] rounded-xl bg-cream font-extrabold">কাল করবো</button>
                    </div>
                  </article>
                );
              })}</div>}
          </section>
        );
      })}
      {tasks.some((tk) => tk.done) && (
        <section>
          <h3 className="font-black text-lg mb-2.5 text-good">শেষ হয়েছে · {tasks.filter((tk) => tk.done).length}</h3>
          <div className="space-y-2">{tasks.filter((tk) => tk.done).map((tk) => (
            <p key={tk.id} className="bg-card border border-line rounded-2xl px-4 py-3.5 font-semibold text-muted line-through">{tk.title}</p>
          ))}</div>
        </section>
      )}
    </div>
  );
}

function Reports({ ctx }) {
  const { data, lang } = ctx;
  const [preset, setPreset] = useState('all');
  const leads = useMemo(() => {
    if (preset === 'all') return data.leads;
    const days = preset === '30' ? 30 : 90;
    const cut = Date.now() - days * 86400000;
    return data.leads.filter((l) => new Date(l.createdAt).getTime() >= cut || (l.wonAt && new Date(l.wonAt).getTime() >= cut));
  }, [data, preset]);
  const sources = sourceReport(leads);
  const reps = repReport(leads, data.reps);
  const reasons = lostReasons(leads);
  const stages = stageSummary(leads, data.stages);
  const exportCsv = () => {
    const rows = [['Business','Contact','Phone','Source','Service','Value','Stage','Assignee','Follow-up','Created'],
      ...leads.map((l) => [l.business, l.contact, l.phone, l.source, l.service, l.value, l.stage, ctx.repOf(l.assignee)?.name || '', l.followUp || '', l.createdAt])];
    const csv = rows.map((r) => r.map(csvEscape).join(',')).join('\n') + '\n# LeadFlow CRM concept demo by Abdullah Al Hadi — sample data';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'leadflow-report.csv'; a.click(); URL.revokeObjectURL(a.href);
    ctx.showToast('CSV export হয়েছে');
  };
  const kpis = [
    ['Pipeline value', taka(pipelineValue(leads))], ['Won revenue', taka(wonRevenue(leads))],
    ['Conversion', conversionRate(leads) + '%'], ['Avg won deal', taka(avgDeal(leads))],
  ];
  return (
    <div className="rise">
      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <h2 className="text-2xl font-black mr-auto">{ctx.t.reports}</h2>
        {[['all','সব সময়'],['30','৩০ দিন'],['90','৯০ দিন']].map(([v, label]) => (
          <button key={v} onClick={() => setPreset(v)} className={`min-h-[48px] px-4 rounded-full font-extrabold text-sm ${preset === v ? 'bg-graphite text-white' : 'bg-card border border-line'}`}>{label}</button>
        ))}
        <button onClick={exportCsv} className="min-h-[48px] px-5 rounded-full bg-coraldeep text-white font-extrabold">CSV export</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(([label, val]) => (
          <div key={label} className="bg-card border border-line rounded-[22px] p-5"><p className="text-muted text-[12px] font-extrabold uppercase">{label}</p><p className="font-black text-[26px] mt-1.5">{val}</p></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <section className="bg-card border border-line rounded-[24px] p-5">
          <h3 className="font-black text-lg mb-4">Stage অনুযায়ী</h3>
          {stages.map((s) => (
            <div key={s.id} className="flex justify-between py-2.5 border-b border-line/70 last:border-0 font-semibold"><span>{lang === 'bn' ? s.bn : s.name}</span><span className="text-muted">{s.count} lead · {taka(s.value)}</span></div>
          ))}
          <h3 className="font-black text-lg mt-6 mb-3">Lost reason</h3>
          {reasons.length === 0 ? <p className="text-muted font-semibold">Lost lead নেই</p> : reasons.map((r) => (
            <div key={r.reason} className="flex justify-between py-2 border-b border-line/70 last:border-0 font-semibold"><span>{r.reason}</span><Badge tone="bad">{r.count}</Badge></div>
          ))}
        </section>
        <section className="bg-card border border-line rounded-[24px] p-5">
          <h3 className="font-black text-lg mb-4">Source অনুযায়ী conversion</h3>
          {sources.map((s) => (
            <div key={s.source} className="mb-3.5">
              <div className="flex justify-between text-sm font-bold"><span>{s.source}</span><span className="text-muted">{s.won}/{s.total} won · {s.rate}% · {taka(s.revenue)}</span></div>
              <div className="h-3 rounded-full bg-cream mt-1.5 overflow-hidden"><div className="h-full bg-coral rounded-full" style={{ width: Math.max(3, s.rate) + '%' }}/></div>
            </div>
          ))}
          <h3 className="font-black text-lg mt-6 mb-3">Rep performance</h3>
          {reps.map((r) => (
            <div key={r.id} className="flex items-center gap-3 py-2.5 border-b border-line/70 last:border-0">
              <Avatar rep={r} size={36}/>
              <span className="flex-1 min-w-0"><span className="block font-extrabold truncate">{r.name}</span><span className="text-muted text-[13px] font-semibold">{r.open} open · {r.won} won · {r.rate}%</span></span>
              <span className="font-black">{taka(r.revenue)}</span>
            </div>
          ))}
        </section>
      </div>
      <p className="text-muted text-sm font-semibold mt-5">Report-এর সংখ্যা sample data থেকে হিসাব করা · LeadFlow CRM concept demo by Abdullah Al Hadi</p>
    </div>
  );
}

function Team({ ctx }) {
  const reps = repReport(ctx.data.leads, ctx.data.reps);
  return (
    <div className="rise">
      <h2 className="text-2xl font-black mb-4">{ctx.t.team} performance</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {reps.map((r) => (
          <article key={r.id} className="card-hover bg-card border border-line rounded-[24px] p-6">
            <Avatar rep={r} size={54}/>
            <h3 className="font-black text-lg mt-3">{r.name}</h3>
            <p className="text-muted font-semibold text-sm">Sales Rep</p>
            <dl className="mt-4 space-y-2 font-semibold">
              <div className="flex justify-between"><dt className="text-muted">Open lead</dt><dd className="font-black">{r.open}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Won</dt><dd className="font-black">{r.won} · {r.rate}%</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Revenue</dt><dd className="font-black text-good">{taka(r.revenue)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Pipeline</dt><dd className="font-black">{taka(r.pipeline)}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}

function Settings({ ctx }) {
  const { data, update, showToast } = ctx;
  const [newStage, setNewStage] = useState('');
  const exportJson = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'leadflow-demo-data.json'; a.click(); URL.revokeObjectURL(a.href);
    showToast('JSON export হয়েছে');
  };
  return (
    <div className="rise max-w-3xl">
      <h2 className="text-2xl font-black mb-4">{ctx.t.settings}</h2>
      <section className="bg-card border border-line rounded-[24px] p-5 mb-4">
        <Field label="Workspace name">
          <input defaultValue={data.workspace} onBlur={(e) => { update((d) => { d.workspace = e.target.value || d.workspace; return d; }); showToast('Workspace name update হয়েছে'); }} className={inputCls}/>
        </Field>
        <h3 className="font-black text-lg mt-2 mb-1">Pipeline stage</h3>
        <p className="text-muted text-sm font-semibold mb-4">নাম বদলালে Kanban-এ সাথে সাথে বদলাবে। Won/Lost শেষের দুইটা fixed।</p>
        {data.stages.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2.5 mb-2.5">
            <span className="w-8 h-8 rounded-full bg-cream flex items-center justify-center font-black text-sm shrink-0">{i + 1}</span>
            <input defaultValue={s.name} disabled={s.id === 'won' || s.id === 'lost'}
              onBlur={(e) => { if (e.target.value.trim()) { update((d) => { d.stages.find((x) => x.id === s.id).name = e.target.value.trim(); return d; }); showToast('Stage name update হয়েছে'); } }}
              className={inputCls + ' flex-1 disabled:opacity-50'}/>
            <Badge>{data.leads.filter((l) => l.stage === s.id).length} lead</Badge>
          </div>
        ))}
        <div className="flex gap-2.5 mt-4">
          <input value={newStage} onChange={(e) => setNewStage(e.target.value)} placeholder="নতুন stage, যেমন Negotiation" className={inputCls + ' flex-1'}/>
          <button disabled={!newStage.trim()} onClick={() => {
            const id = 'st' + Date.now();
            update((d) => { const idx = d.stages.findIndex((s) => s.id === 'won'); d.stages.splice(idx, 0, { id, name: newStage.trim(), bn: newStage.trim() }); return d; });
            setNewStage(''); showToast('নতুন stage যোগ হয়েছে, Pipeline-এ দেখো');
          }} className="min-h-[52px] px-5 rounded-2xl bg-graphite text-white font-extrabold disabled:opacity-40">যোগ করো</button>
        </div>
      </section>
      <section className="bg-card border border-line rounded-[24px] p-5">
        <h3 className="font-black text-lg mb-3">Demo data</h3>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={exportJson} className="min-h-[52px] px-5 rounded-full bg-cream font-extrabold">JSON export</button>
          <button onClick={ctx.reset} className="min-h-[52px] px-5 rounded-full bg-red-50 text-bad font-extrabold">Reset demo data</button>
        </div>
        <p className="text-muted text-sm font-semibold mt-4">Data এই browser-এর localStorage-এ থাকে। Production version-এ Supabase backend, আসল login আর role permission বসবে।</p>
        <p className="text-muted text-sm font-semibold mt-2">Designed &amp; Developed by <a className="underline font-extrabold text-ink" href="https://abdullahalhadi.vercel.app" target="_blank" rel="noreferrer">Abdullah Al Hadi</a></p>
      </section>
    </div>
  );
}

function AddLeadSheet({ ctx, onClose }) {
  const [f, setF] = useState({ business: '', contact: '', phone: '', source: 'Facebook', service: SERVICES[0], value: '50000', assignee: 'arif', followUp: todayStr() });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = () => {
    if (!f.business.trim() || !f.contact.trim()) return setErr('Business আর contact-এর নাম লাগবে');
    if (!validBdPhone(f.phone)) return setErr('সঠিক Bangladeshi mobile number দাও, যেমন 01712345678');
    const id = 'L' + Date.now();
    ctx.update((d) => {
      d.leads.unshift({
        id, business: f.business.trim(), contact: f.contact.trim(), phone: f.phone.replace(/[\s-]/g, ''),
        source: f.source, service: f.service, value: Math.max(0, +f.value || 0), stage: 'new',
        assignee: f.assignee, followUp: f.followUp || null, createdAt: todayStr(), wonAt: null, lostReason: null,
        timeline: [{ type: 'created', text: `Lead created from ${f.source}`, at: todayStr() }],
      });
      d.tour.added = id; d.tour.assigned = false; d.tour.proposal = false; d.tour.won = false; d.tour.viewed = false;
      ctx.logActivity(d, `New lead: ${f.business.trim()} (${f.source})`);
      return d;
    });
    onClose(); ctx.go('pipeline'); ctx.setLeadId(id);
    ctx.showToast('Lead যোগ হয়েছে — এবার rep আর follow-up ঠিক করো');
  };
  return (
    <Sheet title={ctx.t.addLead} onClose={onClose}>
      <Field label="Business name *"><input value={f.business} onChange={set('business')} placeholder="যেমন: Rahman Fashion House" className={inputCls}/></Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Contact person *"><input value={f.contact} onChange={set('contact')} placeholder="নাম" className={inputCls}/></Field>
        <Field label="Mobile number *"><input value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="01712345678" className={inputCls}/></Field>
        <Field label="Source"><select value={f.source} onChange={set('source')} className={inputCls}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Service interest"><select value={f.service} onChange={set('service')} className={inputCls}>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Deal value (৳)"><input type="number" min="0" value={f.value} onChange={set('value')} className={inputCls}/></Field>
        <Field label="Assign rep"><select value={f.assignee} onChange={set('assignee')} className={inputCls}>{ctx.data.reps.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
      </div>
      <Field label="Next follow-up"><input type="date" value={f.followUp} onChange={set('followUp')} className={inputCls}/></Field>
      {err && <p className="bg-red-50 text-bad font-bold rounded-2xl px-4 py-3 mb-4">{err}</p>}
      <button onClick={submit} className="w-full min-h-[58px] rounded-2xl bg-coraldeep text-white font-black text-[17px]">Lead যোগ করো</button>
    </Sheet>
  );
}

function MoveSheet({ ctx, leadId, onClose }) {
  const lead = ctx.data.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  return (
    <Sheet title={`${lead.business} — stage বদলাও`} onClose={onClose}>
      <div className="space-y-2">
        {ctx.data.stages.map((s) => (
          <button key={s.id} disabled={lead.stage === s.id} onClick={() => { ctx.doMove(lead.id, s.id); onClose(); }}
            className={`w-full min-h-[58px] rounded-2xl px-4 flex items-center justify-between font-extrabold text-left ${lead.stage === s.id ? 'bg-graphite text-white' : 'bg-cream/70'}`}>
            <span>{ctx.lang === 'bn' ? s.bn : s.name}</span>
            {lead.stage === s.id && <Badge tone="coral">এখন এখানে</Badge>}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function LostSheet({ ctx, leadId, onClose }) {
  const [reason, setReason] = useState(LOST_REASONS[0]);
  const lead = ctx.data.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  return (
    <Sheet title={`${lead.business} — Lost কারণ`} onClose={onClose}>
      <div className="space-y-2">
        {LOST_REASONS.map((r) => (
          <button key={r} onClick={() => setReason(r)} className={`w-full min-h-[56px] rounded-2xl px-4 font-extrabold text-left ${reason === r ? 'bg-graphite text-white' : 'bg-cream/70'}`}>{r}</button>
        ))}
      </div>
      <button onClick={() => { ctx.doMove(lead.id, 'lost', reason); onClose(); }} className="w-full min-h-[58px] rounded-2xl bg-bad text-white font-black mt-4">Lost হিসেবে mark করো</button>
    </Sheet>
  );
}

function TaskSheet({ ctx, leadId, onClose }) {
  const leads = ctx.visibleLeads.filter(isOpen);
  const [f, setF] = useState({ leadId: leadId || leads[0]?.id || '', title: '', due: todayStr() });
  const submit = () => {
    if (!f.leadId || !f.title.trim()) return ctx.showToast('Lead আর কাজের নাম লাগবে');
    ctx.update((d) => { d.tasks.unshift({ id: 'T' + Date.now(), leadId: f.leadId, title: f.title.trim(), due: f.due, done: false }); return d; });
    onClose(); ctx.showToast('Follow-up task যোগ হয়েছে');
  };
  return (
    <Sheet title="Follow-up task" onClose={onClose}>
      <Field label="Lead"><select value={f.leadId} onChange={(e) => setF({ ...f, leadId: e.target.value })} className={inputCls}>
        {leads.map((l) => <option key={l.id} value={l.id}>{l.business}</option>)}
      </select></Field>
      <Field label="কাজটা কী"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="যেমন: Proposal নিয়ে call করো" className={inputCls}/></Field>
      <Field label="তারিখ"><input type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} className={inputCls}/></Field>
      <button onClick={submit} className="w-full min-h-[58px] rounded-2xl bg-coraldeep text-white font-black">Task যোগ করো</button>
    </Sheet>
  );
}
