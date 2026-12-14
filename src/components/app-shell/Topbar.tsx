"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, Bookmark, Command, FilePlus2, FileSearch, LogOut, Menu, Plus, Search, Settings2, User as UserIcon } from "lucide-react";
import { ALERT_EVENTS } from "@/lib/mock-data";
import { formatDateShort } from "@/lib/format";
import { cn } from "@/lib/cn";
import { USER, openPalette } from "./nav";
import { MenuItem, Popover } from "./Popover";

const ICON = { size: 18, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

const SEGMENT_LABELS: Record<string, string> = {
  overview: "Overview",
  opportunities: "Opportunities",
  "pre-bid": "Pre-bid projects",
  pipeline: "Pipeline",
  proposals: "Proposals",
  alerts: "Alerts",
  settings: "Settings",
  library: "Library",
  foia: "FOIA requests",
  explore: "Explore opportunities",
  new: "New proposal",
  evaluate: "Simulate evaluation",
};

/** Singular titles for dynamic detail routes (/opportunities/[id] and so on). */
const DETAIL_TITLES: Record<string, string> = {
  opportunities: "Opportunity",
  proposals: "Proposal",
  foia: "FOIA request",
};

/** Page title and the parent link shown above it on nested routes, both derived from the pathname. */
function usePageTitle() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  const root = parts[0] ?? "overview";
  const rootLabel = SEGMENT_LABELS[root] ?? "Tender";
  if (parts.length <= 1) return { title: rootLabel, parent: undefined };
  const last = parts[parts.length - 1];
  const known = SEGMENT_LABELS[last];
  let title = known ?? DETAIL_TITLES[root] ?? rootLabel;
  if (root === "proposals" && parts.length === 3 && last === "evaluate") title = "Simulate evaluation";
  return { title, parent: { href: `/${root}`, label: rootLabel } };
}

function IconButton({
  label,
  children,
  ...rest
}: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-text-2 shadow-raise transition-colors duration-[120ms] hover:text-text-1 md:size-9 md:bg-transparent md:shadow-none md:hover:bg-surface-2",
        rest.className,
      )}
    >
      {children}
    </button>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const unread = ALERT_EVENTS.filter((e) => e.unread).length;
  return (
    <div className="relative">
      <IconButton
        ref={ref}
        label={unread ? `Alerts, ${unread} unread` : "Alerts"}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Bell {...ICON} />
        {unread > 0 && <span aria-hidden className="absolute right-[11px] top-[10px] size-2.5 rounded-full border-2 border-surface bg-danger md:right-[9px] md:top-[8px]" />}
      </IconButton>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Recent alerts" className="right-0 top-12 w-[340px] max-w-[calc(100vw-24px)]">
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <span className="type-label text-text-1">Recent alerts</span>
          <span className="type-caption text-text-3">{unread} unread</span>
        </div>
        <ul>
          {ALERT_EVENTS.slice(0, 4).map((e) => (
            <li key={e.id}>
              <Link
                role="menuitem"
                href={e.opportunityId ? `/opportunities/${e.opportunityId}` : "/alerts"}
                onClick={() => setOpen(false)}
                className="block rounded-r2 px-2 py-2 font-normal text-text-1 hover:bg-surface-2 hover:text-text-1 hover:no-underline"
              >
                <span className="type-caption flex items-center gap-2 text-text-3">
                  {e.unread && <span aria-hidden className="size-1.5 rounded-full bg-accent-solid" />}
                  {e.unread && <span className="sr-only-ui">Unread. </span>}
                  <span>{e.kind}</span>
                  <span className="type-num-s">{formatDateShort(e.at)}</span>
                </span>
                <span className="type-body-s mt-0.5 block text-text-1">{e.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-1 border-t border-border pt-1">
          <MenuItem href="/alerts" onClick={() => setOpen(false)}>
            All alerts
          </MenuItem>
        </div>
      </Popover>
    </div>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <div className="relative">
      <button
        ref={ref}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu, ${USER.name}`}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full bg-accent-tint text-[13px] font-semibold text-accent transition-shadow duration-[120ms] hover:shadow-card md:size-9"
      >
        {USER.initials}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Account" className="right-0 top-12 w-60">
        <div className="mb-1 border-b border-border px-2 pb-2 pt-1">
          <div className="type-label text-text-1">{USER.name}</div>
          <div className="type-caption text-text-3">{USER.email}</div>
        </div>
        <div className="pt-1">
          <MenuItem href="/settings" icon={<UserIcon {...ICON} size={14} />} onClick={() => setOpen(false)}>
            Company profile
          </MenuItem>
          <MenuItem href="/settings" icon={<Settings2 {...ICON} size={14} />} onClick={() => setOpen(false)}>
            Settings
          </MenuItem>
          <MenuItem href="/" icon={<LogOut {...ICON} size={14} />}>
            Sign out
          </MenuItem>
        </div>
      </Popover>
    </div>
  );
}

/** Blue pill primary action. Opens a short menu of things you can start. */
function CreateMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <div className="relative">
      <button
        ref={ref}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Create"
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center justify-center gap-2 rounded-full bg-accent-button px-3 text-[14px] font-semibold text-white shadow-btn transition-colors duration-[120ms] hover:bg-accent-button-hover max-sm:w-11 sm:px-5 md:h-9"
      >
        <Plus size={18} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
        <span className="hidden sm:inline">Create</span>
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Create" className="right-0 top-12 w-56">
        <MenuItem href="/proposals/new" icon={<FilePlus2 {...ICON} size={14} />} onClick={() => setOpen(false)}>
          New proposal
        </MenuItem>
        <MenuItem href="/alerts" icon={<Bookmark {...ICON} size={14} />} onClick={() => setOpen(false)}>
          New saved search
        </MenuItem>
        <MenuItem href="/foia" icon={<FileSearch {...ICON} size={14} />} onClick={() => setOpen(false)}>
          New FOIA request
        </MenuItem>
      </Popover>
    </div>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [v, setV] = useState("");
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <form
      role="search"
      className="relative hidden w-[140px] transition-[width] duration-[150ms] focus-within:w-[260px] md:block xl:w-[220px] xl:focus-within:w-[320px]"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(v.trim() ? `/opportunities?q=${encodeURIComponent(v.trim())}` : "/opportunities");
        ref.current?.blur();
      }}
    >
      <label htmlFor="global-search" className="sr-only-ui">
        Search solicitations, agencies, NAICS
      </label>
      <Search {...ICON} size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-3" />
      <input
        id="global-search"
        ref={ref}
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="Search anything..."
        className="type-body-s h-9 w-full rounded-full border border-transparent bg-surface-2 pl-10 pr-4 text-text-1 transition-[border-color,box-shadow] duration-[120ms] hover:border-border-strong focus:border-focus-ring focus:shadow-glow focus:outline-none"
      />
    </form>
  );
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { title, parent } = usePageTitle();
  return (
    <header className="z-bar flex shrink-0 items-center gap-2 px-4 pb-2 pt-3 md:gap-3 md:px-6 md:pb-2 md:pt-3">
      <IconButton label="Open navigation" onClick={onMenu} className="md:hidden">
        <Menu {...ICON} />
      </IconButton>
      <div className="relative min-w-0 flex-1">
        {parent && (
          <Link href={parent.href} className="type-caption absolute -top-3.5 left-0 hidden max-w-full truncate font-medium text-text-3 hover:text-text-1 md:block">
            {parent.label}
          </Link>
        )}
        <h1 className="line-clamp-2 text-[20px] font-semibold leading-6 tracking-[-0.02em] text-heading sm:text-[22px] sm:leading-8 md:line-clamp-1 md:text-[24px] md:leading-8">{title}</h1>
      </div>
      <div className="ui-pill shrink-0 !gap-2 !p-1.5">
        <GlobalSearch />
        <IconButton label="Search" onClick={openPalette} className="max-sm:hidden md:hidden">
          <Search {...ICON} />
        </IconButton>
        <CreateMenu />
        <Notifications />
        <IconButton label="Open command palette (Ctrl K)" onClick={openPalette} className="hidden md:flex">
          <Command {...ICON} />
        </IconButton>
        <UserMenu />
      </div>
    </header>
  );
}
