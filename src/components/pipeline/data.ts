import { daysUntil } from "@/lib/format";

export type Stage = "watch" | "bid" | "nobid" | "submitted" | "won";

export const STAGES: { id: Stage; label: string; weight: number }[] = [
  { id: "watch", label: "Watch", weight: 0.1 },
  { id: "bid", label: "Bid", weight: 0.4 },
  { id: "nobid", label: "No-bid", weight: 0 },
  { id: "submitted", label: "Submitted", weight: 0.55 },
  { id: "won", label: "Won", weight: 1 },
];

export const OWNERS = ["Rosa Martinez", "Jonah Tran", "Dana Kowalski", "Priya Raman"] as const;

export type Activity = { at: string; who: string; text: string };
export type Comment = { at: string; who: string; text: string };

export type Deal = {
  id: string;
  solicitation: string;
  agency: string;
  title: string;
  due: string;
  value: number;
  naics: string;
  setAside: string;
  score: number;
  owner: string;
  stage: Stage;
  note: string;
  comments: Comment[];
  activity: Activity[];
  proposalId?: string;
  /** Date a submitted or won deal closed, if different from the due date. */
  closed?: string;
};

const act = (at: string, who: string, text: string): Activity => ({ at, who, text });

export const DEALS: Deal[] = [
  { id: "d1", solicitation: "RFP 26-0418", agency: "Fort Worth ISD", title: "Roof replacement, three elementary campuses", due: "2026-12-19", value: 1_800_000, naics: "236220", setAside: "Local preference", score: 91, owner: "Rosa Martinez", stage: "watch", note: "Pre-bid walk is Dec 10. Roofing sub from the Keller job is a likely teammate.", comments: [{ at: "Dec 4", who: "Jonah Tran", text: "Bonding capacity covers this. Worth moving to Bid after the walk." }], activity: [act("Dec 3", "Rosa Martinez", "Added to Watch"), act("Dec 3", "System", "Score 91, strong")] },
  { id: "d2", solicitation: "W912DQ-27-R-0041", agency: "USACE Omaha District", title: "Levee gate rehabilitation, Fort Calhoun, NE", due: "2027-01-22", value: 4_200_000, naics: "237990", setAside: "Small business", score: 86, owner: "Rosa Martinez", stage: "bid", note: "Need a third past performance reference within 5 years. Gavins Point counts if we can get the CO letter.", comments: [{ at: "Dec 5", who: "Dana Kowalski", text: "Bid bond quote from Travelers is in the drive, 20% as required." }, { at: "Dec 2", who: "Rosa Martinez", text: "Questions to the CO are due Dec 29." }], activity: [act("Dec 5", "Dana Kowalski", "Uploaded bid bond quote"), act("Dec 2", "Rosa Martinez", "Moved from Watch to Bid"), act("Nov 28", "Rosa Martinez", "Added to Watch")], proposalId: "levee-gate" },
  { id: "d3", solicitation: "36C25727Q0112", agency: "VA Network Contracting Office 17", title: "HVAC controls upgrade, Temple VA Medical Center", due: "2026-12-28", value: 865_000, naics: "238220", setAside: "SDVOSB", score: 83, owner: "Jonah Tran", stage: "bid", note: "Teaming with a certified SDVOSB. Teaming agreement draft out for signature.", comments: [], activity: [act("Dec 4", "Jonah Tran", "Moved from Watch to Bid")], proposalId: "hvac-temple" },
  { id: "d4", solicitation: "TEA-RFO-2027-009", agency: "Texas Education Agency", title: "Statewide student information system migration support", due: "2027-01-15", value: 3_100_000, naics: "541512", setAside: "None", score: 74, owner: "Priya Raman", stage: "watch", note: "", comments: [], activity: [act("Dec 1", "Priya Raman", "Added to Watch")] },
  { id: "d5", solicitation: "47PF0027R0009", agency: "GSA Public Buildings Service, Region 7", title: "Janitorial services, Fritz G. Lanham Federal Building", due: "2027-01-08", value: 2_400_000, naics: "561720", setAside: "8(a)", score: 71, owner: "Dana Kowalski", stage: "bid", note: "We hold 8(a) eligibility through 2028. Pricing sheet needs wage determination update.", comments: [{ at: "Dec 3", who: "Dana Kowalski", text: "SCA wage determination 2015-5169 rev 31 is in the solicitation." }], activity: [act("Dec 3", "Dana Kowalski", "Moved from Watch to Bid")] },
  { id: "d6", solicitation: "ITB 27-014", agency: "University of Oklahoma", title: "Parking structure repair, Lot 19", due: "2026-12-22", value: 1_200_000, naics: "236220", setAside: "None", score: 68, owner: "Jonah Tran", stage: "watch", note: "", comments: [], activity: [act("Nov 30", "Jonah Tran", "Added to Watch")] },
  { id: "d7", solicitation: "80JSC027R0003", agency: "NASA Johnson Space Center", title: "Facility security guard services", due: "2027-02-03", value: 12_600_000, naics: "561612", setAside: "Small business", score: 62, owner: "Priya Raman", stage: "watch", note: "", comments: [], activity: [act("Dec 2", "Priya Raman", "Added to Watch")] },
  { id: "d8", solicitation: "RFB 2000003417", agency: "Los Angeles Unified School District", title: "Modular classroom installation, Phase 4", due: "2027-01-29", value: 9_700_000, naics: "236220", setAside: "None", score: 58, owner: "Rosa Martinez", stage: "watch", note: "", comments: [], activity: [act("Nov 29", "Rosa Martinez", "Added to Watch")] },
  { id: "d9", solicitation: "70RCSA27R00000008", agency: "Dept. of Homeland Security, CISA", title: "Zero trust architecture assessment", due: "2027-01-12", value: 5_500_000, naics: "541519", setAside: "WOSB", score: 49, owner: "Priya Raman", stage: "watch", note: "", comments: [], activity: [act("Dec 1", "System", "Added to Watch from saved search")] },
  { id: "d10", solicitation: "RFP SCA-27-00331", agency: "NYC School Construction Authority", title: "Boiler plant conversion, PS 134 Queens", due: "2027-02-11", value: 6_300_000, naics: "238220", setAside: "MWBE goal 30%", score: 44, owner: "Jonah Tran", stage: "nobid", note: "No-bid: no NYC licensed master plumber on staff.", comments: [], activity: [act("Dec 2", "Jonah Tran", "Moved to No-bid. Reason: Missing license or certification")] },
  { id: "d11", solicitation: "FA301627R0017", agency: "U.S. Air Force, 502d Contracting Sq.", title: "Runway lighting replacement, Lackland AFB", due: "2027-02-17", value: 18_900_000, naics: "237310", setAside: "None", score: 31, owner: "Dana Kowalski", stage: "nobid", note: "No-bid: value above bonding capacity.", comments: [], activity: [act("Nov 30", "Dana Kowalski", "Moved to No-bid. Reason: Exceeds bonding capacity")] },
  { id: "d12", solicitation: "RFP 27-0206-NET", agency: "Univ. of Illinois System", title: "Campus network switch refresh, 14 buildings", due: "2026-12-16", value: 740_000, naics: "334210", setAside: "None", score: 22, owner: "Priya Raman", stage: "nobid", note: "", comments: [], activity: [act("Nov 27", "Priya Raman", "Moved to No-bid. Reason: Outside our capabilities")] },
  { id: "d13", solicitation: "RFQ TPS-27-031", agency: "Tulsa Public Schools", title: "Elevator modernization, Central High School", due: "2026-12-10", value: 1_100_000, naics: "238290", setAside: "None", score: 66, owner: "Jonah Tran", stage: "bid", note: "Quote from the elevator OEM is the long pole. Price sheet due to Rosa Dec 8.", comments: [{ at: "Dec 5", who: "Jonah Tran", text: "OEM quote arrives Monday." }], activity: [act("Dec 5", "Jonah Tran", "Moved from Watch to Bid")] },
  { id: "d14", solicitation: "ODOT-27-2210", agency: "Oklahoma Dept. of Transportation", title: "Bridge deck sealing, US-69 corridor", due: "2026-11-24", value: 2_200_000, naics: "237310", setAside: "None", score: 72, owner: "Rosa Martinez", stage: "submitted", note: "Submitted Nov 24. Award decision expected Jan.", comments: [], activity: [act("Nov 24", "Rosa Martinez", "Submitted proposal")] },
  { id: "d15", solicitation: "RFP TPS-26-118", agency: "Tulsa Public Schools", title: "Cafeteria equipment replacement, four sites", due: "2026-12-01", value: 900_000, naics: "333318", setAside: "None", score: 64, owner: "Dana Kowalski", stage: "submitted", note: "", comments: [], activity: [act("Dec 1", "Dana Kowalski", "Submitted proposal")] },
  { id: "d16", solicitation: "RFP NPS-26-044", agency: "Norman Public Schools", title: "Gymnasium HVAC replacement", due: "2026-10-30", value: 1_400_000, naics: "238220", setAside: "None", score: 80, owner: "Jonah Tran", stage: "won", closed: "2026-11-18", note: "Awarded Nov 18 at $1,380,000. Kickoff meeting Dec 14.", comments: [], activity: [act("Nov 18", "System", "Marked Won"), act("Oct 30", "Jonah Tran", "Submitted proposal")] },
];

export const NO_BID_REASONS = [
  "Outside our capabilities",
  "Exceeds bonding capacity",
  "Missing license or certification",
  "Not enough time to respond",
  "Price not competitive",
  "Other",
];

export function stageLabel(s: Stage): string {
  return STAGES.find((x) => x.id === s)!.label;
}

export function weightedValue(d: Deal): number {
  if (d.stage === "won") return d.value;
  const w = STAGES.find((x) => x.id === d.stage)!.weight;
  return d.value * w * (d.score / 100);
}

export function isActiveStage(s: Stage): boolean {
  return s === "watch" || s === "bid";
}

export function dueDays(d: Deal): number {
  return daysUntil(d.due);
}
