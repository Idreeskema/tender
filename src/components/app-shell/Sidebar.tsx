"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Check, ChevronDown, ChevronsUpDown, LifeBuoy, Moon, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { NAV_GROUPS, ORGS, SETTINGS_ITEM, USER, isActive, openPalette, type NavItem } from "./nav";
import { MenuItem, Popover } from "./Popover";

const ICON = { size: 18, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

/** Round mark: near-black disc with the Tender "T" (same glyph as the brand mark). */
function RoundMark() {
  return (
    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-button text-white shadow-btn">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M6.5 7.5h11M12 7.5v9.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17.25" cy="17" r="1.6" fill="currentColor" fillOpacity="0.7" />
      </svg>
    </span>
  );
}

function Wordmark({ rail }: { rail?: boolean }) {
  return (
    <Link href="/overview" className="flex items-center gap-2.5 rounded-full hover:no-underline" aria-label="Tender home">
      <RoundMark />
      {!rail && <span className="text-[20px] font-semibold leading-none tracking-[-0.02em] text-heading">Tender</span>}
    </Link>
  );
}

function NavLink({ item, rail, onNavigate, touch }: { item: NavItem; rail: boolean; onNavigate?: () => void; touch?: boolean }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={rail ? item.label : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-full px-3.5 text-[14px] leading-5 transition-[background-color,box-shadow] duration-[120ms] hover:no-underline",
        touch ? "h-11" : "h-10",
        rail && "mx-auto w-10 justify-center px-0",
        active
          ? "bg-surface font-semibold text-text-1 shadow-raise hover:text-text-1"
          : "font-normal text-text-2 hover:bg-white/70 hover:text-text-1",
      )}
    >
      <Icon {...ICON} className={cn("shrink-0", active ? "text-text-1" : "text-text-2")} />
      {!rail && <span className="flex-1 truncate">{item.label}</span>}
      {rail && <span className="sr-only-ui">{item.label}</span>}
      {!rail && item.count !== undefined && <span className="type-num-s font-medium text-text-3">{item.count}</span>}
    </Link>
  );
}

/** 40px round white icon button used at the foot of the sidebar. */
const roundBtn =
  "flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-text-2 shadow-raise transition-colors duration-[120ms] hover:text-text-1 hover:no-underline max-md:size-11";

function OrgSwitcher({ rail }: { rail: boolean }) {
  const [open, setOpen] = useState(false);
  const [org, setOrg] = useState(ORGS[0]);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <div className={cn("relative pb-2", rail ? "px-2" : "px-3")}>
      <button
        ref={ref}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Organization: ${org.name}. Switch organization`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-11 w-full items-center gap-2.5 rounded-full bg-surface px-2 text-left shadow-raise transition-colors duration-[120ms] hover:bg-white",
          rail && "justify-center px-0",
        )}
      >
        <span className="type-caption flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-tint font-semibold text-accent">
          {org.name[0]}
        </span>
        {!rail && (
          <>
            <span className="type-label min-w-0 flex-1 truncate text-text-1">{org.name}</span>
            <ChevronsUpDown {...ICON} size={14} className="text-text-3" />
          </>
        )}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Organizations" className="left-3 top-12 w-60">
        <div className="type-caption px-2 py-1 text-text-3">Switch organization</div>
        {ORGS.map((o) => (
          <MenuItem
            key={o.id}
            selected={o.id === org.id}
            icon={o.id === org.id ? <Check {...ICON} size={14} /> : <span className="w-3.5" />}
            meta={o.meta}
            onClick={() => {
              setOrg(o);
              setOpen(false);
            }}
          >
            {o.name}
          </MenuItem>
        ))}
      </Popover>
    </div>
  );
}

function SidebarBody({
  rail,
  onNavigate,
  onToggle,
  onClose,
}: {
  rail: boolean;
  onNavigate?: () => void;
  onToggle?: () => void;
  onClose?: () => void;
}) {
  const touch = !!onClose;
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-[72px] shrink-0 items-center justify-between pt-2", rail ? "justify-center" : "px-5")}>
        <Wordmark rail={rail} />
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close navigation" className={roundBtn}>
            <X {...ICON} />
          </button>
        )}
      </div>
      <div className="pt-1">
        <OrgSwitcher rail={rail} />
      </div>
      {touch && (
        <div className="px-3 pb-1 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose?.();
              openPalette();
            }}
            className="flex h-11 w-full items-center gap-2.5 rounded-full bg-surface px-4 text-left text-[14px] text-text-3 shadow-raise"
          >
            <Search size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
            Search anything...
          </button>
        </div>
      )}
      <nav aria-label="Primary" className={cn("flex-1 overflow-y-auto py-2", rail ? "px-2" : "px-3")}>
        {NAV_GROUPS.map((g) => (
          <div key={g.label} className="mb-4">
            {!rail ? (
              <div className="type-label flex items-center gap-1 px-3.5 pb-1.5 pt-1 font-medium text-text-3">
                {g.label}
                <ChevronDown size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
              </div>
            ) : (
              <div aria-hidden className="mx-auto mb-2 h-px w-5 bg-border-strong" />
            )}
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} rail={rail} onNavigate={onNavigate} touch={touch} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className={cn("shrink-0 pb-4 pt-2", rail ? "px-2" : "px-3")}>
        <NavLink item={SETTINGS_ITEM} rail={rail} onNavigate={onNavigate} touch={touch} />
        <div className={cn("mt-3 flex items-center gap-2.5", rail ? "flex-col px-0" : "px-1.5")}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-tint text-[13px] font-semibold text-accent" aria-hidden>
            {USER.initials}
          </span>
          {!rail && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold leading-5 text-text-1">{USER.name}</span>
              <span className="type-caption block truncate text-text-3">Capture lead</span>
            </span>
          )}
        </div>
        <div className={cn("mt-3 flex items-center gap-2", rail ? "flex-col" : "px-1.5")}>
          <a href="mailto:support@tender.example" aria-label="Contact support" title="Contact support" className={roundBtn}>
            <LifeBuoy {...ICON} />
          </a>
          <button type="button" aria-label="Theme: light (dark mode is not available yet)" title="Light theme" className={roundBtn}>
            <Moon {...ICON} />
          </button>
          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
              title={rail ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(roundBtn, !rail && "ml-auto")}
            >
              {rail ? <PanelLeftOpen {...ICON} /> : <PanelLeftClose {...ICON} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Desktop sidebar: 248px, or 64px rail when collapsed (no panel, no border: items sit on the frame). Hidden under 768px (drawer used instead). */
export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      aria-label="Sidebar"
      className={cn(
        "z-bar hidden shrink-0 md:block",
        "w-16",
        collapsed ? "lg:w-16" : "lg:w-[248px]",
      )}
    >
      {/* Below 1024px we always render the rail; at 1024+ the user's choice applies. */}
      <div className="hidden h-full lg:block">
        <SidebarBody rail={collapsed} onToggle={onToggle} />
      </div>
      <div className="h-full lg:hidden">
        <SidebarBody rail />
      </div>
    </aside>
  );
}

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-drawer md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
      <button type="button" aria-label="Close navigation" className="absolute inset-0 animate-fade-in bg-scrim" onClick={onClose} />
      <div className="absolute inset-y-2 left-2 w-[280px] max-w-[calc(100vw-16px)] animate-drawer-in overflow-hidden rounded-r7 bg-bg shadow-l2">
        <SidebarBody rail={false} onNavigate={onClose} onClose={onClose} />
      </div>
    </div>
  );
}
