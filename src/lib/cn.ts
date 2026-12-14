import { clsx, type ClassValue } from "clsx";

/** Join class names (clsx). Tailwind conflicts are not merged; avoid passing conflicting utilities. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
