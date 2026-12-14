"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const noopSubscribe = () => () => {};

/** True on the client after hydration, false on the server. Safe gate for portals. */
export function useIsClient(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/**
 * Modal behaviour for drawers and dialogs: Esc to close, focus moved in and trapped,
 * focus returned to the trigger, background inert, page scroll locked.
 * Put data-autofocus on an element to choose the initial focus target.
 */
export function useModalLayer(
  open: boolean,
  onClose: () => void,
  ref: RefObject<HTMLElement | null>,
  modal = true,
) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // Portaled layers mount only after hydration; re-run the effect once the node exists,
  // so a layer that is open on first render still gets Esc, focus trap and focus move.
  const isClient = useIsClient();

  useEffect(() => {
    if (!open || !isClient) return;
    const node = ref.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );

    const target = node.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0] ?? node;
    target.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !modal) return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);

    const inerted: Element[] = [];
    let prevOverflow = "";
    if (modal) {
      for (const child of Array.from(document.body.children)) {
        if (!child.contains(node) && !child.hasAttribute("inert")) {
          child.setAttribute("inert", "");
          inerted.push(child);
        }
      }
      prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", onKey);
      inerted.forEach((el) => el.removeAttribute("inert"));
      if (modal) document.documentElement.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open, modal, ref, isClient]);
}

/** Call `handler` when a pointer goes down outside `ref` (and `ignore`, if given). */
export function useOutsideClick(
  ref: RefObject<HTMLElement | null>,
  handler: () => void,
  active: boolean,
) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });
  useEffect(() => {
    if (!active) return;
    function onDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) handlerRef.current();
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active, ref]);
}
