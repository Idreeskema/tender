// Opportunity entries for the command palette. Populated from mock data.
import { OPPORTUNITIES } from "@/lib/mock-data";

export const OPPORTUNITY_COMMANDS = OPPORTUNITIES.map((o) => ({
  id: `o-${o.id}`,
  group: "Opportunities",
  label: o.title,
  hint: o.solicitationId,
  href: `/opportunities/${o.id}`,
  keywords: `${o.agency} ${o.naics} ${o.solicitationId}`,
}));
