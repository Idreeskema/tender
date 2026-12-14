"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CommandPalette } from "./CommandPalette";
import { MobileDrawer, Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const KEY = "tender.sidebar.collapsed";

/**
 * App chrome. The root carries `data-theme="soft"`: globals.css re-declares the design tokens
 * (radii, shadows, surfaces, borders) inside that scope, so everything below is restyled without
 * touching the marketing, signup or login screens. Layout: grey canvas, one big rounded frame
 * (12px canvas margin from md up), no panel or divider between sidebar, topbar and content.
 *
 * `main#main` is the single scroll container for page content and has NO padding:
 * pages apply their own `px-6` and may use `h-full` + inner scroll regions (the Opportunities feed does).
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [drawerPath, setDrawerPath] = useState(pathname);
  const [barHidden, setBarHidden] = useState(false);
  const [barH, setBarH] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);
  const lastTop = useRef(0);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const measure = () => setBarH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Hide the top bar while scrolling down, bring it back on any upward scroll or near the top.
  function onMainScroll(e: React.UIEvent<HTMLElement>) {
    const top = e.currentTarget.scrollTop;
    const delta = top - lastTop.current;
    if (top < 24 || delta < -6) setBarHidden(false);
    else if (delta > 6 && top > 80) setBarHidden(true);
    lastTop.current = top;
  }

  useEffect(() => {
    // Restore saved preference after mount (avoids hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(KEY) === "1");
  }, []);

  // Portaled layers (palette, dialogs, deal panel) render under <body>, outside the shell root,
  // so mirror the soft theme onto <body> while the app is mounted. Marketing pages never see it.
  useEffect(() => {
    document.body.dataset.theme = "soft";
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  // Close the mobile drawer on route change.
  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setDrawer(false);
  }

  return (
    <div data-theme="soft" className="soft-canvas h-dvh overflow-hidden text-text-1">
      <div className="soft-frame flex h-full overflow-hidden">
        <Sidebar
          collapsed={collapsed}
          onToggle={() =>
            setCollapsed((c) => {
              localStorage.setItem(KEY, c ? "0" : "1");
              return !c;
            })
          }
        />
        <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            ref={barRef}
            inert={barHidden}
            onFocusCapture={() => setBarHidden(false)}
            style={{ marginTop: barHidden ? -barH : 0 }}
            className={`relative z-bar transition-[margin,opacity] duration-200 ease-out motion-reduce:transition-none ${barHidden ? "opacity-0" : "opacity-100"}`}
          >
            <Topbar onMenu={() => setDrawer(true)} />
          </div>
          {/* relative: contains sr-only / absolutely positioned descendants so they scroll with main
              instead of stretching the document past the viewport. */}
          <main id="main" tabIndex={-1} onScroll={onMainScroll} className="relative min-h-0 flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
      <CommandPalette />
    </div>
  );
}
