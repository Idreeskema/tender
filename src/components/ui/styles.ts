/** Shared class strings for form controls. 6px radius, white, 1px #CED4DA-ish border, blue border + glow on focus. */
export const controlBase =
  "w-full rounded-r2 border border-border-strong bg-surface text-text-1 type-body " +
  "transition-[border-color,box-shadow] duration-[120ms] hover:border-text-3 " +
  "focus:border-focus-ring focus:shadow-glow focus:outline-none " +
  "disabled:bg-surface-2 disabled:text-text-3 disabled:hover:border-border-strong disabled:cursor-not-allowed " +
  // :read-only also matches <button>, so scope it to real text fields or every Select looks disabled.
  "[&:is(input,textarea):read-only]:bg-surface-2 [&:is(input,textarea):read-only]:hover:border-border-strong " +
  "aria-[invalid=true]:border-danger aria-[invalid=true]:hover:border-danger aria-[invalid=true]:focus:shadow-[0_0_0_3px_rgba(192,40,31,0.2)]";

/** sm 32px (inline filters), md 40px (dense app tables/filters), lg 50px (forms, signup/login). */
export const controlHeight = {
  sm: "h-8 px-2.5",
  md: "h-10 px-3",
  lg: "h-[50px] px-3",
} as const;

export type ControlSize = keyof typeof controlHeight;
