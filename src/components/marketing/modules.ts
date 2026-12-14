import {
  CalendarClock,
  ClipboardCheck,
  FileDiff,
  FileSearch,
  Landmark,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export type Stage = "Discover" | "Understand" | "Evaluate" | "Prepare" | "Win" | "Learn";

export type SolutionSection = {
  id: string;
  name: string;
  icon: LucideIcon;
  title: string;
  body: string;
  bullets: string[];
};

export type Solution = {
  slug: string;
  /** Menu / footer / card name. */
  name: string;
  /** One line for the Solutions menu. */
  short: string;
  /** Marketing headline, shared by the landing card and the page hero. */
  title: string;
  /** Landing card body. */
  body: string;
  /** Longer intro on the solution page. */
  lead: string;
  explore: string;
  /** The live module in the app preview. */
  appHref: string;
  icon: LucideIcon;
  /** Journey stages this solution covers. */
  stages: Stage[];
  /** Feature blocks. For Pre-bid these are the three sub-modules. */
  sections: SolutionSection[];
};

/** Journey order, left to right. */
export const STAGES: { stage: Stage; line: string; slug: string }[] = [
  { stage: "Discover", line: "Every winnable bid and RFQ, flagged early", slug: "bid-rfq-monitoring" },
  { stage: "Understand", line: "Who the buyer is and how they award", slug: "pre-bid-intelligence" },
  { stage: "Evaluate", line: "The drawings, dates, and Q&A that decide a bid", slug: "pre-bid-intelligence" },
  { stage: "Prepare", line: "A compliance matrix before you write", slug: "proposal-ai" },
  { stage: "Win", line: "A response that is never disqualified", slug: "proposal-ai" },
  { stage: "Learn", line: "Who won, at what price, against whom", slug: "post-award-intelligence" },
];

/** Tender's four solution pages, in the order a bid moves through them. */
export const SOLUTIONS: Solution[] = [
  {
    slug: "bid-rfq-monitoring",
    name: "Bid and RFQ monitoring",
    short: "Every winnable RFP flagged early",
    title: "Flag every winnable RFP early",
    body: "Tender watches federal, state, and district portals for new bids and RFQs, scores each against your firm, and compares every amendment with the version before it.",
    lead: "Most firms learn about a bid the day it is released. Tender watches the portals you bid in, flags the solicitations your firm can win, and tells you the day an amendment moves a date or a requirement.",
    explore: "Explore bid monitoring",
    appHref: "/alerts",
    icon: FileDiff,
    stages: ["Discover"],
    sections: [
      {
        id: "watch",
        name: "Portal watch",
        icon: FileDiff,
        title: "Every portal you bid in, in one feed",
        body: "Federal, state, and school district portals are read continuously and matched to your NAICS codes, states, and set-asides.",
        bullets: [
          "New bids and RFQs scored against your firm's size, trade, and past wins",
          "Alerts by email or in the app, set per saved search",
          "Duplicate postings across portals collapsed into one record",
        ],
      },
      {
        id: "amendments",
        name: "Amendment compare",
        icon: FileDiff,
        title: "Catch every amendment the day it posts",
        body: "Each amendment is compared with the version before it, old and new text side by side, so a moved due date never reaches you described as minor revisions.",
        bullets: [
          "Line-by-line difference on dates, quantities, and requirements",
          "A plain-language summary of what changed and what it affects",
          "Every change logged against the opportunity in your pipeline",
        ],
      },
    ],
  },
  {
    slug: "pre-bid-intelligence",
    name: "Pre-bid intelligence",
    short: "Forecasts, buyers, and project context",
    title: "See the recompete before the solicitation posts",
    body: "Forecasts, sources-sought notices, and expiring contracts, tied to the buyer's award history and the project documents, so capture starts while you can still talk to the buyer.",
    lead: "Pre-bid intelligence covers everything you learn before you write a word: what is coming, who is buying, and what the project really requires.",
    explore: "Explore pre-bid intelligence",
    appHref: "/pre-bid",
    icon: CalendarClock,
    stages: ["Understand", "Evaluate"],
    sections: [
      {
        id: "forecasts",
        name: "Pre-bid projects",
        icon: CalendarClock,
        title: "Start capture while you can still talk to the buyer",
        body: "Tender watches sources-sought notices, forecasts, and expiring contracts, and ties each one to the contract it will replace.",
        bullets: [
          "Recompete dates estimated from the incumbent's contract end",
          "Sources-sought and forecast notices linked to the likely solicitation",
          "A pre-bid project becomes an opportunity automatically when it posts",
        ],
      },
      {
        id: "buyers",
        name: "Buyer intelligence",
        icon: Landmark,
        title: "Know whether a buyer awards to firms your size",
        body: "Each agency and school district gets a profile built from its own award history: how it splits work, who it picks, and how long it takes to decide.",
        bullets: [
          "Share of awards to small, local, and set-aside firms",
          "Typical award size, incumbent retention, and time to decision",
          "Contacts and past solicitations for every buyer",
        ],
      },
      {
        id: "context",
        name: "Project context",
        icon: FileSearch,
        title: "Get the facts that decide a bid in one list",
        body: "The drawings, site visit notes, and Q&A log are read in full. Dates, bonding, site conditions, and answers already given to other bidders land in one place.",
        bullets: [
          "Bonding, insurance, and site-visit requirements pulled out of the documents",
          "Q&A answers given to other bidders, searchable",
          "Each fact links back to the page it came from",
        ],
      },
    ],
  },
  {
    slug: "proposal-ai",
    name: "Proposal AI and compliance",
    short: "Never be disqualified for non-responsiveness",
    title: "Never get disqualified for non-responsiveness",
    body: "Sections L and M become a compliance matrix the day you decide to bid. Each requirement links to the paragraph that answers it, and gaps are flagged well before the deadline.",
    lead: "A bid that misses one mandatory requirement is thrown out before anyone reads the price. Proposal AI builds the matrix from the solicitation and checks your response against it until the day you submit.",
    explore: "Explore proposals and compliance",
    appHref: "/proposals",
    icon: ClipboardCheck,
    stages: ["Prepare", "Win"],
    sections: [
      {
        id: "matrix",
        name: "Compliance matrix",
        icon: ClipboardCheck,
        title: "Have the compliance matrix before you write",
        body: "Every shall, must, and will in Sections L and M becomes a row, with an owner and a status.",
        bullets: [
          "Requirements extracted with the page and paragraph they came from",
          "Each row linked to the paragraph in your draft that answers it",
          "Amendments update the matrix and flag the rows they change",
        ],
      },
      {
        id: "draft",
        name: "Drafting and review",
        icon: ClipboardCheck,
        title: "Draft from your own past performance",
        body: "Proposal AI drafts from your library of past proposals and project records, then scores the draft against the evaluation criteria.",
        bullets: [
          "Answers drawn from your library, with the source shown",
          "An evaluation view that scores each section against Section M",
          "A pre-submission check for missing forms, signatures, and attachments",
        ],
      },
    ],
  },
  {
    slug: "post-award-intelligence",
    name: "Post-award intelligence",
    short: "Outsourced FOIA and competitor intel",
    title: "Capture post-award intelligence automatically",
    body: "When an award posts, Tender links it to the solicitation, files the FOIA request for the winning proposal, and keeps a record of each competitor's wins and prices.",
    lead: "The most useful bid data is public once an award is made, but only if someone asks for it. Tender tracks awards, files and follows FOIA requests for you, and turns the results into competitor records.",
    explore: "Explore award intelligence",
    appHref: "/foia",
    icon: Trophy,
    stages: ["Learn"],
    sections: [
      {
        id: "awards",
        name: "Award tracking",
        icon: Trophy,
        title: "Learn who won, at what price, and against whom",
        body: "Awards are linked back to the solicitation, so every bid you lose still teaches you something.",
        bullets: [
          "Winner, price, and number of bidders for each award",
          "Competitor profiles built from their wins in your market",
          "Your own win and loss record by buyer and trade",
        ],
      },
      {
        id: "foia",
        name: "Outsourced FOIA",
        icon: FileSearch,
        title: "We file the request and follow it up",
        body: "Tender prepares and files the FOIA or public records request for the winning proposal and tracks it until the documents arrive.",
        bullets: [
          "Requests drafted for the right agency and records officer",
          "Deadlines, appeals, and responses tracked in one place",
          "Received documents read and added to the competitor record",
        ],
      },
    ],
  },
];

export function getSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}
