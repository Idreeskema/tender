/** Static option sets and pure helpers for the signup wizard. */

export const STEPS = ["Account", "Geography", "Customers", "Capabilities", "Summary"] as const;

export type StateOption = { code: string; name: string; region: string };

export const REGIONS = ["Northeast", "Southeast", "Midwest", "Southwest", "West"] as const;

export const STATES: StateOption[] = [
  ["AL", "Alabama", "Southeast"], ["AK", "Alaska", "West"], ["AZ", "Arizona", "Southwest"],
  ["AR", "Arkansas", "Southeast"], ["CA", "California", "West"], ["CO", "Colorado", "West"],
  ["CT", "Connecticut", "Northeast"], ["DE", "Delaware", "Northeast"], ["FL", "Florida", "Southeast"],
  ["GA", "Georgia", "Southeast"], ["HI", "Hawaii", "West"], ["ID", "Idaho", "West"],
  ["IL", "Illinois", "Midwest"], ["IN", "Indiana", "Midwest"], ["IA", "Iowa", "Midwest"],
  ["KS", "Kansas", "Midwest"], ["KY", "Kentucky", "Southeast"], ["LA", "Louisiana", "Southeast"],
  ["ME", "Maine", "Northeast"], ["MD", "Maryland", "Northeast"], ["MA", "Massachusetts", "Northeast"],
  ["MI", "Michigan", "Midwest"], ["MN", "Minnesota", "Midwest"], ["MS", "Mississippi", "Southeast"],
  ["MO", "Missouri", "Midwest"], ["MT", "Montana", "West"], ["NE", "Nebraska", "Midwest"],
  ["NV", "Nevada", "West"], ["NH", "New Hampshire", "Northeast"], ["NJ", "New Jersey", "Northeast"],
  ["NM", "New Mexico", "Southwest"], ["NY", "New York", "Northeast"], ["NC", "North Carolina", "Southeast"],
  ["ND", "North Dakota", "Midwest"], ["OH", "Ohio", "Midwest"], ["OK", "Oklahoma", "Southwest"],
  ["OR", "Oregon", "West"], ["PA", "Pennsylvania", "Northeast"], ["RI", "Rhode Island", "Northeast"],
  ["SC", "South Carolina", "Southeast"], ["SD", "South Dakota", "Midwest"], ["TN", "Tennessee", "Southeast"],
  ["TX", "Texas", "Southwest"], ["UT", "Utah", "West"], ["VT", "Vermont", "Northeast"],
  ["VA", "Virginia", "Southeast"], ["WA", "Washington", "West"], ["WV", "West Virginia", "Southeast"],
  ["WI", "Wisconsin", "Midwest"], ["WY", "Wyoming", "West"],
].map(([code, name, region]) => ({ code, name, region }));

export const stateName = (code: string) => STATES.find((s) => s.code === code)?.name ?? code;

export type CustomerType = { id: string; label: string; example: string; weight: number };

export const CUSTOMER_TYPES: CustomerType[] = [
  { id: "k12", label: "K-12 districts", example: "Fort Worth ISD, Los Angeles Unified", weight: 0.14 },
  { id: "highered", label: "Higher education", example: "University of Oklahoma, Univ. of Illinois System", weight: 0.09 },
  { id: "city", label: "City", example: "City of Tulsa, City of Austin", weight: 0.13 },
  { id: "county", label: "County", example: "Harris County, Cook County", weight: 0.1 },
  { id: "state", label: "State agency", example: "Texas Education Agency, Caltrans", weight: 0.12 },
  { id: "district", label: "Special district or utility", example: "Metropolitan Water District, port authorities", weight: 0.06 },
  { id: "transit", label: "Transit", example: "DART, King County Metro", weight: 0.05 },
  { id: "fedcivil", label: "Federal civilian", example: "GSA, VA, DHS, USACE", weight: 0.17 },
  { id: "dod", label: "DoD", example: "U.S. Air Force, Navy NAVFAC, Army", weight: 0.14 },
];

export const CERTS = [
  { id: "sb", label: "Small business", full: "Small business (SBA size standard)" },
  { id: "8a", label: "8(a)", full: "8(a) Business Development" },
  { id: "hubzone", label: "HUBZone", full: "Historically Underutilized Business Zone" },
  { id: "sdvosb", label: "SDVOSB", full: "Service-Disabled Veteran-Owned Small Business" },
  { id: "wosb", label: "WOSB", full: "Women-Owned Small Business" },
  { id: "mwbe", label: "MBE / WBE", full: "State minority or women business enterprise" },
  { id: "dbe", label: "DBE", full: "Disadvantaged Business Enterprise (USDOT)" },
] as const;

export const AGENCY_SUGGESTIONS = [
  "Fort Worth ISD", "Houston ISD", "Los Angeles Unified School District", "NYC School Construction Authority",
  "Texas Education Agency", "Texas Department of Transportation", "Oklahoma Department of Central Services",
  "University of Oklahoma", "University of Illinois System", "University of Texas System",
  "City of Tulsa", "City of Austin", "Harris County", "Cook County",
  "Dallas Area Rapid Transit", "Metropolitan Water District of Southern California",
  "USACE Omaha District", "USACE Fort Worth District", "GSA Public Buildings Service, Region 7",
  "VA Network Contracting Office 17", "NASA Johnson Space Center", "Dept. of Homeland Security, CISA",
  "U.S. Air Force, 502d Contracting Squadron", "NAVFAC Southwest",
];

/** Mock estimate of open solicitations that pass the profile's hard filters. */
export const TOTAL_OPEN = 11214;

export type EstimateInput = {
  /** Sum of per-state county shares (1 per whole state). */
  geoUnits: number; nationwide: boolean; federal: boolean;
  types: string[]; capCount: number; certs: string[];
  min: number; max: number;
};

export function estimateMatches(i: EstimateInput): number {
  const geo = i.nationwide ? 1 : Math.min(1, i.geoUnits * 0.021 + (i.geoUnits ? 0.012 : 0));
  const typeShare = i.types.length
    ? Math.min(1, i.types.reduce((a, id) => a + (CUSTOMER_TYPES.find((c) => c.id === id)?.weight ?? 0), 0))
    : 0.6;
  const fedPenalty = i.federal ? 1 : 0.82;
  const tagShare = i.capCount ? Math.min(0.55, 0.05 + i.capCount * 0.045) : 0.3;
  const size = i.max > 0 ? Math.min(1, 0.35 + Math.log10(Math.max(i.max, 1)) / 14 + (i.max - i.min > 0 ? 0.08 : 0)) : 0.7;
  const setAside = i.certs.length ? 1 + Math.min(0.2, i.certs.length * 0.05) : 1;
  const n = TOTAL_OPEN * geo * typeShare * fedPenalty * tagShare * size * setAside;
  return Math.max(0, Math.round(n));
}

export const BUILD_STAGES = [
  "Checking 11,214 open solicitations against your states",
  "Reading requirements and set-asides",
  "Scoring fit against your capabilities",
  "Ranking the top ten",
];
