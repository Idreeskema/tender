import {
  Bell,
  FileText,
  Kanban,
  LayoutDashboard,
  Search,
  Settings2,
  HardHat,
  Library,
  FileSearch,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Plain mono count shown at the right, optional. */
  count?: number;
};

export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Work",
    items: [{ label: "Overview", href: "/overview", icon: LayoutDashboard }],
  },
  {
    label: "Bid & RFQ monitoring",
    items: [
      { label: "Opportunities", href: "/opportunities", icon: Search },
      { label: "Alerts", href: "/alerts", icon: Bell },
    ],
  },
  {
    label: "Pre-bid intelligence",
    items: [{ label: "Pre-bid projects", href: "/pre-bid", icon: HardHat }],
  },
  {
    label: "Proposal AI",
    items: [
      { label: "Pipeline", href: "/pipeline", icon: Kanban },
      { label: "Proposals", href: "/proposals", icon: FileText },
      { label: "Library", href: "/library", icon: Library },
    ],
  },
  {
    label: "Post-award",
    items: [{ label: "FOIA requests", href: "/foia", icon: FileSearch }],
  },
];

export const SETTINGS_ITEM: NavItem = {
  label: "Settings",
  href: "/settings",
  icon: Settings2,
};

export const ALL_NAV: NavItem[] = [
  ...NAV_GROUPS.flatMap((g) => g.items),
  SETTINGS_ITEM,
];

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export const ORGS = [
  { id: "delmar", name: "Delmar Mechanical", meta: "Tulsa, OK" },
  { id: "delmar-fed", name: "Delmar Federal Group", meta: "Oklahoma City, OK" },
];

export const USER = { name: "Rosa Martinez", email: "rmartinez@delmarmechanical.example", initials: "RM" };

export const PALETTE_EVENT = "tender:open-palette";
export function openPalette() {
  window.dispatchEvent(new Event(PALETTE_EVENT));
}
