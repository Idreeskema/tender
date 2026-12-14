import { NAICS_OPTIONS, OPPORTUNITIES } from "@/lib/mock-data";

/**
 * Mock catalog for /opportunities/explore: every solicitation Tender tracks, including ones that
 * fall outside the saved matching preferences. The 12 seed opportunities are included as In inbox.
 * Fictional agencies and numbers, same naming style as the main fixture.
 */

export type ExploreStatus = "inbox" | "filtered" | "docs";

export interface ExploreRow {
  id: string;
  title: string;
  agency: string;
  /** Two-letter state code. */
  state: string;
  solicitationId: string;
  /** YYYY-MM-DD */
  dueDate: string;
  postedDate: string;
  naics: string;
  naicsTitle: string;
  value: number;
  status: ExploreStatus;
  /** Why a Filtered out row did not match. Shown on hover or focus. */
  reason?: string;
  keywords: string[];
  /** Set when the row is one of the seed opportunities already in the inbox. */
  opportunityId?: string;
}

const NAICS_TITLE = Object.fromEntries(NAICS_OPTIONS.map((n) => [n.code, n.title]));
NAICS_TITLE["541611"] = "Administrative management and general management consulting";
NAICS_TITLE["561612"] = "Security guards and patrol services";

function x(
  id: string,
  title: string,
  agency: string,
  state: string,
  solicitationId: string,
  dueDate: string,
  naics: string,
  value: number,
  status: ExploreStatus,
  reason: string | undefined,
  keywords: string[],
  postedDate = "2026-11-24",
): ExploreRow {
  return { id, title, agency, state, solicitationId, dueDate, postedDate, naics, naicsTitle: NAICS_TITLE[naics] ?? "Other services", value, status, reason, keywords };
}

const OUT_STATE = "Outside your states";
const NAICS_MISS = "NAICS not matched";
const TOO_BIG = "Above your $6M maximum";
const TOO_SMALL = "Below your $1M minimum";
const SET_ASIDE = "Requires a set-aside you do not hold";

/** Rows outside the seed set. */
export const EXPLORE_EXTRA: ExploreRow[] = [
  x("ex-01", "Boiler and chiller replacement, Central High School", "Tulsa Public Schools (OK)", "OK", "ITB 27-031", "2027-01-14", "238220", 2_350_000, "docs", undefined, ["boiler", "chiller", "hvac", "school"], "2026-12-03"),
  x("ex-02", "Gymnasium roof restoration, four campuses", "Broken Arrow Public Schools (OK)", "OK", "RFP 27-009", "2027-01-20", "238160", 1_480_000, "docs", undefined, ["roof", "restoration", "school"], "2026-12-02"),
  x("ex-03", "Campus chilled water loop expansion", "Oklahoma State University", "OK", "RFP 27-0118", "2027-02-04", "237990", 4_900_000, "docs", undefined, ["chilled water", "utility", "campus"], "2026-12-04"),
  x("ex-04", "Pump station rehabilitation, Bayou Teche", "Louisiana DOTD", "LA", "SOL 4400021877", "2027-01-27", "237990", 3_200_000, "docs", undefined, ["pump station", "drainage", "rehabilitation"], "2026-12-01"),
  x("ex-05", "Electrical service upgrade, municipal courthouse", "City of Lafayette (LA)", "LA", "RFB 27-0442", "2027-01-09", "238210", 1_150_000, "docs", undefined, ["electrical", "switchgear", "courthouse"], "2026-12-05"),
  x("ex-06", "Detention facility HVAC controls retrofit", "Bernalillo County (NM)", "NM", "ITB 2027-018", "2027-01-30", "238220", 2_780_000, "docs", undefined, ["controls", "hvac", "detention"], "2026-11-30"),
  x("ex-07", "Dormitory fire alarm and sprinkler replacement", "University of New Mexico", "NM", "RFP UNM-27-044", "2027-02-10", "236220", 5_400_000, "docs", undefined, ["fire alarm", "sprinkler", "dormitory"], "2026-12-04"),
  x("ex-08", "Library renovation and mechanical upgrade", "City of Norman (OK)", "OK", "RFP 27-017", "2027-02-18", "236220", 3_650_000, "docs", undefined, ["library", "renovation", "mechanical"], "2026-12-05"),
  x("ex-09", "Wastewater treatment plant blower replacement", "City of Shreveport (LA)", "LA", "ITB 27-0305", "2027-02-02", "237990", 2_120_000, "docs", undefined, ["wastewater", "blower", "treatment plant"], "2026-12-03"),
  x("ex-10", "Hangar door and roof repair, Kirtland AFB", "USAF 377th CONS", "NM", "FA700027Q0066", "2026-12-23", "238160", 910_000, "docs", undefined, ["hangar", "roof", "repair"], "2026-12-02"),
  x("ex-11", "Cafeteria kitchen exhaust and make-up air", "Lubbock ISD (TX)", "TX", "RFP 27-0163", "2027-01-22", "238220", 1_240_000, "docs", undefined, ["kitchen", "exhaust", "air handling"], "2026-12-04"),

  x("ex-12", "Light rail station canopy and platform repairs", "Metro Transit (MN)", "MN", "RFB 27-0207", "2027-01-16", "236220", 3_900_000, "filtered", OUT_STATE, ["station", "canopy", "transit"]),
  x("ex-13", "Elementary school HVAC replacement, 11 sites", "Clark County School District (NV)", "NV", "RFP 27-ES-0412", "2027-02-09", "238220", 7_800_000, "filtered", OUT_STATE, ["hvac", "school", "replacement"]),
  x("ex-14", "Seawall rehabilitation, Pier 40", "Port of Oakland (CA)", "CA", "RFB 27-114", "2027-01-26", "237990", 5_600_000, "filtered", OUT_STATE, ["seawall", "pier", "marine"]),
  x("ex-15", "Fire station 7 new construction", "City of Raleigh (NC)", "NC", "RFQ 27-0081", "2027-02-12", "236220", 4_300_000, "filtered", OUT_STATE, ["fire station", "new construction"]),
  x("ex-16", "Roofing replacement, municipal garage", "City of Columbus (OH)", "OH", "ITB 27-0344", "2026-12-30", "238160", 1_900_000, "filtered", OUT_STATE, ["roof", "garage"]),
  x("ex-17", "Cooling tower and boiler plant upgrade", "Florida Atlantic University", "FL", "ITB 27-FAU-009", "2027-02-17", "238220", 2_950_000, "filtered", OUT_STATE, ["cooling tower", "boiler", "plant"]),
  x("ex-18", "Water main replacement, Phase 3", "Denver Water (CO)", "CO", "RFB 27-0219", "2027-01-13", "237990", 8_400_000, "filtered", OUT_STATE, ["water main", "replacement"]),
  x("ex-19", "Courthouse electrical and lighting retrofit", "King County (WA)", "WA", "RFP 27-0091", "2027-02-23", "238210", 2_240_000, "filtered", OUT_STATE, ["lighting", "electrical", "courthouse"]),
  x("ex-20", "Organizational change management support", "Texas Workforce Commission", "TX", "RFO 320-27-0014", "2027-01-21", "541611", 1_700_000, "filtered", NAICS_MISS, ["consulting", "change management"]),
  x("ex-21", "Campus security officer services", "Houston Community College (TX)", "TX", "RFP 27-0128", "2027-01-08", "561612", 2_400_000, "filtered", NAICS_MISS, ["security", "guards", "campus"]),
  x("ex-22", "Janitorial services, administrative buildings", "State of Oklahoma OMES", "OK", "SOL 0900000411", "2027-01-11", "561720", 1_350_000, "filtered", NAICS_MISS, ["janitorial", "custodial"]),
  x("ex-23", "Landscape maintenance, municipal parks", "City of Albuquerque (NM)", "NM", "ITB 27-0073", "2027-01-19", "561730", 860_000, "filtered", NAICS_MISS, ["landscape", "parks", "mowing"]),
  x("ex-24", "Statewide bridge replacement program, Package B", "Texas DOT", "TX", "CSJ 0912-00-318", "2027-02-02", "237310", 41_000_000, "filtered", TOO_BIG, ["bridge", "replacement", "highway"]),
  x("ex-25", "Medical center central plant expansion", "VA Medical Center, New Orleans", "LA", "36C25627R0044", "2027-02-26", "236220", 22_500_000, "filtered", TOO_BIG, ["central plant", "medical center"]),
  x("ex-26", "Door hardware replacement, middle school", "Norman Public Schools (OK)", "OK", "ITB 27-006", "2026-12-18", "238910", 215_000, "filtered", TOO_SMALL, ["door", "hardware"]),
  x("ex-27", "Parking lot resurfacing, library annex", "City of Santa Fe (NM)", "NM", "RFQ 27-0029", "2026-12-21", "238910", 340_000, "filtered", TOO_SMALL, ["parking lot", "resurfacing"]),
  x("ex-28", "Renovation of Building 310, small business reserve", "U.S. Army Corps of Engineers, Tulsa District", "OK", "W912BV27R0012", "2027-01-23", "236220", 3_100_000, "filtered", SET_ASIDE, ["renovation", "8(a)", "small business"]),
  x("ex-29", "HVAC repair IDIQ, HUBZone", "GSA PBS Region 7", "TX", "47PF0027R0021", "2027-02-05", "238220", 4_700_000, "filtered", SET_ASIDE, ["hvac", "idiq", "hubzone"]),
  x("ex-30", "Student housing electrical upgrade", "University of Virginia", "VA", "RFP UVA-27-0153", "2027-02-15", "238210", 3_800_000, "filtered", OUT_STATE, ["electrical", "housing"]),
];

/** The seed opportunities, as Explore rows. `status` here is the baseline; the view overrides it live. */
export const EXPLORE_SEED: ExploreRow[] = OPPORTUNITIES.map((o) => ({
  id: `ex-${o.id}`,
  title: o.title,
  agency: o.agency,
  state: o.state,
  solicitationId: o.solicitationId,
  dueDate: o.dueDate,
  postedDate: o.postedDate,
  naics: o.naics,
  naicsTitle: o.naicsTitle,
  value: o.value,
  status: "inbox" as const,
  keywords: [o.naicsTitle.toLowerCase(), o.setAside.toLowerCase(), o.place.toLowerCase()],
  opportunityId: o.id,
}));

export const EXPLORE_ROWS: ExploreRow[] = [...EXPLORE_SEED, ...EXPLORE_EXTRA];

export const EXPLORE_STATES: string[] = Array.from(new Set(EXPLORE_ROWS.map((r) => r.state))).sort();
