// StressLedger seed data — Doug W.

export type Period = "day" | "wk" | "mo";

export interface OngoingItem {
  id: string;
  name: string;
  hrs: number;
  period: Period;
  stress: number;
  recovery: number;
  strategy: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  start: string;
  end: string;
  hrs: number;
  stress: number;
  recovery: number;
  outcome: string;
  notes: string;
}

export interface EventItem {
  id: string;
  name: string;
  start: string;
  end?: string;
  hrs: number;
  stress: number;
  recovery: number;
  notes: string;
}

export interface BombTemplate {
  id: string;
  name: string;
  defaultSeverity: number;
  defaultRadius: string;
  description: string;
}

export interface BombInstance {
  id: string;
  templateId: string | null;
  instanceName: string;
  severity: number;
  radius: string;
  loggedAt: string;
  clearsOn: string;
  description: string;
}

export interface CheckIn {
  date: string;
  zone: number;
  note: string;
  hiddenStressor: string;
}

export type LogType = "general" | "reflection" | "win" | "concern" | "bomb" | "action";

export interface LogEntry {
  id: string;
  date: string;
  type: LogType;
  text: string;
}

export interface MgmtPlan {
  protecting: string;
  reducing: string;
  bombs: string;
  focus: string;
}

export interface Ledger {
  user: { name: string; startDate: string };
  ongoing: OngoingItem[];
  projects: ProjectItem[];
  events: EventItem[];
  bombTemplates: BombTemplate[];
  bombInstances: BombInstance[];
  checkIns: CheckIn[];
  logEntries: LogEntry[];
  mgmtPlan: MgmtPlan;
}

export const SL_DATA: Ledger = {
  user: { name: "Doug W.", startDate: "2026-01-01" },

  ongoing: [
    { id: "o1",  name: "Sleeping",            hrs: 210, period: "mo", stress: 0,  recovery: 10,  strategy: "Maintain 7-8 hr nightly" },
    { id: "o2",  name: "Cooking",             hrs: 90,  period: "mo", stress: 30, recovery: 20,  strategy: "Batch on weekends" },
    { id: "o3",  name: "Eating",              hrs: 60,  period: "mo", stress: 10, recovery: 20,  strategy: "-" },
    { id: "o4",  name: "Time with Huong",     hrs: 52,  period: "mo", stress: 20, recovery: 50,  strategy: "Protect Sundays" },
    { id: "o5",  name: "Watching TV",         hrs: 35,  period: "mo", stress: 10, recovery: 20,  strategy: "-" },
    { id: "o6",  name: "Advisory work",       hrs: 30,  period: "mo", stress: 50, recovery: 50,  strategy: "Cap at 8 hrs/wk" },
    { id: "o7",  name: "House work",          hrs: 30,  period: "mo", stress: 30, recovery: 0,   strategy: "-" },
    { id: "o8",  name: "Reading",             hrs: 26,  period: "mo", stress: 0,  recovery: 10,  strategy: "-" },
    { id: "o9",  name: "Gaming",              hrs: 26,  period: "mo", stress: 60, recovery: 30,  strategy: "Reduce when bombs active" },
    { id: "o10", name: "Friends / Social",    hrs: 17,  period: "mo", stress: 30, recovery: 100, strategy: "Protect — high recovery" },
    { id: "o11", name: "Fitness",             hrs: 17,  period: "mo", stress: 40, recovery: 80,  strategy: "3x weekly minimum" },
    { id: "o12", name: "Helping unpaid",      hrs: 17,  period: "mo", stress: 40, recovery: 50,  strategy: "-" },
    { id: "o13", name: "BD for Business",     hrs: 16,  period: "mo", stress: 80, recovery: 10,  strategy: "Reduce if possible" },
    { id: "o14", name: "Meditating",          hrs: 11,  period: "mo", stress: 0,  recovery: 50,  strategy: "Increase" },
    { id: "o15", name: "Grocery Shopping",    hrs: 9,   period: "mo", stress: 30, recovery: 10,  strategy: "-" },
    { id: "o16", name: "Beauty+ Stuff",       hrs: 9,   period: "mo", stress: 50, recovery: 10,  strategy: "-" },
    { id: "o17", name: "Delivering Training", hrs: 8,   period: "mo", stress: 50, recovery: 50,  strategy: "-" },
    { id: "o18", name: "Stock Trading",       hrs: 8,   period: "mo", stress: 60, recovery: 10,  strategy: "Cap exposure" },
  ],

  projects: [
    { id: "p1", name: "Mai's Engagement",  start: "2026-03-01", end: "2026-07-15", hrs: 8,  stress: 50, recovery: 20, outcome: "Wedding planned", notes: "-" },
    { id: "p2", name: "Jake's Job Search", start: "2026-02-15", end: "2026-06-30", hrs: 6,  stress: 80, recovery: 10, outcome: "Job secured",     notes: "High emotional load" },
    { id: "p3", name: "Planning Japan",    start: "2026-04-01", end: "2026-09-15", hrs: 9,  stress: 50, recovery: 30, outcome: "Trip booked",     notes: "-" },
    { id: "p4", name: "Podcast",           start: "2026-01-15", end: "2026-12-31", hrs: 9,  stress: 30, recovery: 10, outcome: "12 episodes",     notes: "Ongoing this year" },
    { id: "p5", name: "Geekfest",          start: "2026-04-15", end: "2026-05-30", hrs: 17, stress: 30, recovery: 40, outcome: "Event delivered", notes: "Fun, but heavy month" },
  ],

  events: [
    { id: "e1", name: "Wedding (J&S)",    start: "2026-05-22", end: "2026-05-22", hrs: 14, stress: 60, recovery: 40, notes: "Travel + family" },
    { id: "e2", name: "Quarterly review", start: "2026-04-30", end: "2026-04-30", hrs: 6,  stress: 70, recovery: 0,  notes: "High pressure" },
  ],

  bombTemplates: [
    { id: "b1", name: "Ba Ngoai's Shenanigans", defaultSeverity: 80,  defaultRadius: "2d", description: "Family flare-up" },
    { id: "b2", name: "Rob's Cancer",           defaultSeverity: 100, defaultRadius: "3d", description: "Health update on Rob" },
    { id: "b3", name: "Huy's Shenanigans",      defaultSeverity: 90,  defaultRadius: "2d", description: "-" },
    { id: "b4", name: "Bad day for Huong",      defaultSeverity: 70,  defaultRadius: "1d", description: "Spousal support" },
    { id: "b5", name: "Unexpected bad news",    defaultSeverity: 80,  defaultRadius: "2d", description: "-" },
    { id: "b6", name: "Health concerns",        defaultSeverity: 90,  defaultRadius: "3d", description: "-" },
  ],

  bombInstances: [
    { id: "bi1", templateId: "b2", instanceName: "Rob — chemo round 3 starting", severity: 95, radius: "3d", loggedAt: "2026-05-03", clearsOn: "2026-05-06", description: "Tough news from his oncologist; staying close." },
    { id: "bi2", templateId: "b4", instanceName: "Huong — rough Monday at work", severity: 55, radius: "1d", loggedAt: "2026-05-04", clearsOn: "2026-05-05", description: "-" },
  ],

  checkIns: [
    { date: "2026-05-05", zone: 2, note: "Holding the line", hiddenStressor: "Worry about Rob" },
    { date: "2026-05-04", zone: 3, note: "Rough Monday",     hiddenStressor: "Jake job rejection news" },
    { date: "2026-05-03", zone: 3, note: "-",                hiddenStressor: "Rob update" },
    { date: "2026-05-02", zone: 2, note: "-",                hiddenStressor: "-" },
    { date: "2026-05-01", zone: 1, note: "Quiet weekend",    hiddenStressor: "-" },
  ],

  logEntries: [
    { id: "l1", date: "2026-05-05", type: "reflection", text: "Noticing the BD work is the single biggest unrecovered drain. Need to either cap hours or systematize." },
    { id: "l2", date: "2026-05-04", type: "bomb",       text: "Huy called twice — fielded both. Calmer than last time. Maybe 1d radius is right, not 2." },
    { id: "l3", date: "2026-05-03", type: "concern",    text: "Three weeks without a real break. Geekfest closeout colliding with Japan planning." },
    { id: "l4", date: "2026-05-02", type: "win",        text: "Got out for a 2hr walk with Huong. Stress dropped immediately. Cheap, repeatable." },
    { id: "l5", date: "2026-05-01", type: "action",     text: "→ Block Sat morning for fitness. Non-negotiable." },
    { id: "l6", date: "2026-04-30", type: "general",    text: "Quarterly review went fine. The dread costs more than the event itself." },
    { id: "l7", date: "2026-04-28", type: "reflection", text: "Pattern: bombs cluster right after I take recovery. Almost like I let down my guard. Worth watching." },
  ],

  mgmtPlan: {
    protecting: "Sunday mornings with Huong. Three fitness sessions per week.\nReading at night before sleep — no screens.\nMeditation 15 min before BD calls.",
    reducing:   "BD for Business → currently 16 hrs/mo, target 10 hrs/mo by Aug.\nGaming when bombs are active — cap at 6 hrs/wk during blast windows.\nStock trading time when not actually trading — close the tab.",
    bombs:      "Rob: weekly call regardless of news. Pre-allocate 3hr recovery after every update.\nFamily flare-ups: 30 min phone, then disengage. No same-day decisions.\nHuong's bad days: present, not solving. Walk if possible.",
    focus:      "May: close out Geekfest cleanly. Don't let it bleed into June.\nProtect fitness while project load is high.\nGet ahead of Japan planning before it becomes a bomb itself.",
  },
};

export const calcStress = (i: { stress: number; hrs: number }) => (i.stress / 100) * i.hrs;
export const calcRecovery = (i: { recovery: number; hrs: number }) => (i.recovery / 100) * i.hrs;

export const ZONES = [
  { key: "BORED",        color: "#1D9E75", bg: "#0d2a2a", mark: "·" },
  { key: "CONTENT",      color: "#639922", bg: "#0d2a18", mark: "·" },
  { key: "BUSY",         color: "#97C459", bg: "#1a3a10", mark: "◆" },
  { key: "RUNNING HARD", color: "#EF9F27", bg: "#2a2a08", mark: "·" },
  { key: "STRESSED OUT", color: "#E24B4A", bg: "#2a0d0d", mark: "·" },
] as const;
