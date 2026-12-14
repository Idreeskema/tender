export type Channel = "Email" | "Slack";
export type Cadence = "Instant" | "Daily digest";

export interface Rule {
  id: string;
  name: string;
  threshold: number;
  states: string[];
  keywords: string[];
  setAsides: string[];
  channel: Channel;
  cadence: Cadence;
  last: string;
  weekly: number;
  on: boolean;
}

export const initialRules: Rule[] = [
  { id: "r1", name: "Texas schools under $5M", threshold: 70, states: ["TX"], keywords: ["roof", "HVAC", "modular"], setAsides: [], channel: "Email", cadence: "Daily digest", last: "Today, 7:00 AM", weekly: 14, on: true },
  { id: "r2", name: "Federal small business, 8(a) and SDVOSB", threshold: 60, states: [], keywords: [], setAsides: ["SB", "8(a)", "SDVOSB"], channel: "Slack", cadence: "Instant", last: "Dec 5, 4:52 PM", weekly: 9, on: true },
  { id: "r3", name: "Anything scoring 85 or higher", threshold: 85, states: ["TX", "OK", "LA", "NM"], keywords: [], setAsides: [], channel: "Slack", cadence: "Instant", last: "Today, 6:12 AM", weekly: 3, on: true },
  { id: "r4", name: "Oklahoma municipal water and sewer", threshold: 55, states: ["OK"], keywords: ["wastewater", "headworks", "lift station"], setAsides: [], channel: "Email", cadence: "Daily digest", last: "Dec 3, 7:00 AM", weekly: 2, on: false },
];

export const STATE_CHOICES = ["TX", "OK", "LA", "NM", "AR", "KS", "CO", "AZ", "MS", "NE", "MO", "CA"];
export const SET_ASIDE_CHOICES = ["SB", "8(a)", "HUBZone", "SDVOSB", "WOSB"];

export interface Muted {
  id: string;
  kind: "Solicitation" | "Agency" | "Keyword";
  label: string;
  detail: string;
  until: string;
  by: string;
}

export const initialMuted: Muted[] = [
  { id: "m1", kind: "Solicitation", label: "FA301627R0017, Runway lighting replacement", detail: "Bonding requirement beyond your line", until: "Until it closes, Feb 17, 2027", by: "Rosa Martinez, Nov 30" },
  { id: "m2", kind: "Agency", label: "Los Angeles Unified School District", detail: "Outside travel radius", until: "Until Mar 1, 2027", by: "Rosa Martinez, Nov 12" },
  { id: "m3", kind: "Keyword", label: "janitorial", detail: "Not a service line", until: "No end date", by: "James Tran, Oct 21" },
];

export const digestSections = [
  {
    title: "New matches",
    rows: [
      { score: 91, title: "Roof replacement, three elementary campuses", meta: "Fort Worth ISD, due Dec 19, 2026, $1.8M", why: "+18 NAICS 236220 is your primary code" },
      { score: 83, title: "HVAC controls upgrade, Temple VA Medical Center", meta: "VA NCO 17, due Dec 28, 2026, $865K, SDVOSB", why: "+14 Place of performance is in your states" },
      { score: 74, title: "Statewide student information system migration support", meta: "Texas Education Agency, due Jan 15, 2027, $3.1M", why: "+11 Value is within your usual range" },
    ],
  },
];
