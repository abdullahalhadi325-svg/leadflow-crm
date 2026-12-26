// Seed data — fictional Bangladeshi agency/service leads. Dates are relative to
// the day the demo is first opened so overdue/today follow-ups always make sense.
const d = (offset) => {
  const x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + offset);
  return x.toISOString().slice(0, 10);
};
let seq = 0;
const lead = (business, contact, phone, source, service, value, stage, assignee, follow, created, extra = {}) => ({
  id: 'L' + (++seq), business, contact, phone, source, service, value, stage, assignee,
  followUp: follow === null ? null : d(follow), createdAt: d(created),
  wonAt: stage === 'won' ? d(extra.won ?? -3) : null,
  lostReason: stage === 'lost' ? (extra.reason || 'Budget') : null,
  timeline: extra.timeline || [
    { type: 'created', text: `Lead created from ${source}`, at: d(created) },
    ...(stage !== 'new' ? [{ type: 'stage', text: `Moved to ${stage}`, at: d(created + 1) }] : []),
    ...(extra.note ? [{ type: 'note', text: extra.note, at: d(created + 1) }] : []),
  ],
});

export function seed() {
  seq = 0;
  const leads = [
    lead('Rahman Fashion House', 'Shakil Rahman', '01712345678', 'Facebook', 'E-commerce website', 65000, 'new', 'arif', 0, -1, { note: 'Page থেকে message করেছে, COD order website চায়।' }),
    lead('Green Leaf Restaurant', 'Farhana Islam', '01823456789', 'Referral', 'Website + online menu', 45000, 'new', 'nusrat', 1, 0),
    lead('Dhaka Dental Care', 'Dr. Tanvir Ahmed', '01934567890', 'Website', 'Appointment website', 55000, 'new', 'tanvir', 0, -2),
    lead('Style Point Menswear', 'Rakibul Hasan', '01645678901', 'Facebook', 'E-commerce website', 80000, 'contacted', 'arif', -1, -5, { note: 'দাম শুনে ভাবছে, catalog পাঠানো হয়েছে।' }),
    lead('Noor Coaching Center', 'Hafizur Rahman', '01556789012', 'Walk-in', 'School ERP', 120000, 'contacted', 'nusrat', 0, -4),
    lead('City Electronics', 'Sumon Das', '01767890123', 'Referral', 'POS + inventory ERP', 150000, 'qualified', 'arif', -2, -9, { note: '৩টা branch, stock mismatch-ই মূল সমস্যা। Demo দেখেছে।' }),
    lead('Mim Beauty Parlour', 'Mim Akter', '01878901234', 'Facebook', 'Booking website', 35000, 'qualified', 'nusrat', 2, -6),
    lead('Al Madina Travels', 'Yusuf Ali', '01989012345', 'Website', 'Website + marketing', 70000, 'qualified', 'tanvir', 0, -7),
    lead('Fresh Bazar Grocery', 'Kamal Hossain', '01690123456', 'Referral', 'E-commerce website', 95000, 'proposal', 'arif', 1, -12, { note: 'Proposal পাঠানো হয়েছে, delivery charge নিয়ে প্রশ্ন আছে।' }),
    lead('Bright Future Academy', 'Sharmin Sultana', '01501234567', 'Walk-in', 'School ERP + LMS', 180000, 'proposal', 'nusrat', -1, -14),
    lead('Urban Fitness Gym', 'Nayeem Chowdhury', '01711223344', 'Facebook', 'Website + marketing', 60000, 'proposal', 'tanvir', 3, -10),
    lead('Sylhet Tea House', 'Abdul Karim', '01822334455', 'Referral', 'E-commerce website', 75000, 'won', 'arif', null, -20, { won: -4, note: 'Advance পাওয়া গেছে, কাজ শুরু।' }),
    lead('Moulvibazar Pharmacy', 'Rina Begum', '01933445566', 'Walk-in', 'POS + inventory ERP', 110000, 'won', 'nusrat', null, -25, { won: -8 }),
    lead('Ocean View Hotel', 'Imran Sheikh', '01644556677', 'Website', 'Booking website', 140000, 'won', 'tanvir', null, -30, { won: -12 }),
    lead('Kids Zone Toys', 'Papia Rani', '01555667788', 'Facebook', 'E-commerce website', 50000, 'lost', 'arif', null, -18, { reason: 'Budget' }),
    lead('Techno Computer Shop', 'Biplob Kumar', '01766778899', 'Walk-in', 'POS + inventory ERP', 90000, 'lost', 'tanvir', null, -22, { reason: 'Chose competitor' }),
    lead('Rose Garden Florist', 'Tania Rahman', '01877889900', 'Facebook', 'Website + marketing', 30000, 'lost', 'nusrat', null, -16, { reason: 'No response' }),
    lead('Haque Traders', 'Mizanur Haque', '01988990011', 'Referral', 'POS + inventory ERP', 200000, 'qualified', 'arif', 0, -8, { note: 'Wholesale হিসাব এখন খাতায়, due ledger দরকার।' }),
  ];
  const tasks = [
    { id: 'T1', leadId: 'L6', title: 'City Electronics-কে demo recap পাঠাও', due: d(-2), done: false },
    { id: 'T2', leadId: 'L4', title: 'Style Point-কে call করে সিদ্ধান্ত জানো', due: d(-1), done: false },
    { id: 'T3', leadId: 'L1', title: 'Rahman Fashion-কে প্রথম call', due: d(0), done: false },
    { id: 'T4', leadId: 'L10', title: 'Bright Future-এর proposal follow-up', due: d(0), done: false },
    { id: 'T5', leadId: 'L9', title: 'Fresh Bazar delivery charge হিসাব পাঠাও', due: d(1), done: false },
    { id: 'T6', leadId: 'L18', title: 'Haque Traders site visit ঠিক করো', due: d(2), done: false },
    { id: 'T7', leadId: 'L12', title: 'Sylhet Tea House kickoff meeting', due: d(-1), done: true },
  ];
  return {
    workspace: 'LeadFlow Demo Workspace',
    stages: [
      { id: 'new', name: 'New', bn: 'নতুন' },
      { id: 'contacted', name: 'Contacted', bn: 'যোগাযোগ হয়েছে' },
      { id: 'qualified', name: 'Qualified', bn: 'যোগ্য' },
      { id: 'proposal', name: 'Proposal', bn: 'প্রস্তাব পাঠানো' },
      { id: 'won', name: 'Won', bn: 'জিতেছি' },
      { id: 'lost', name: 'Lost', bn: 'হারিয়েছি' },
    ],
    reps: [
      { id: 'arif', name: 'Arif Chowdhury', initials: 'AC', color: '#D9432F' },
      { id: 'nusrat', name: 'Nusrat Jahan', initials: 'NJ', color: '#177245' },
      { id: 'tanvir', name: 'Tanvir Hasan', initials: 'TH', color: '#8A5A00' },
    ],
    leads, tasks,
    tour: { added: null, assigned: false, proposal: false, won: false, viewed: false },
    activity: [
      { text: 'Sylhet Tea House marked Won by Arif', at: d(-4) },
      { text: 'Proposal sent to Bright Future Academy', at: d(-2) },
      { text: 'New lead: Green Leaf Restaurant (Referral)', at: d(0) },
    ],
  };
}
export const SOURCES = ['Facebook', 'Referral', 'Website', 'Walk-in'];
export const SERVICES = ['E-commerce website', 'POS + inventory ERP', 'School ERP', 'School ERP + LMS', 'Website + marketing', 'Booking website', 'Appointment website', 'Website + online menu'];
export const LOST_REASONS = ['Budget', 'Chose competitor', 'No response', 'Timing', 'Not specified'];
