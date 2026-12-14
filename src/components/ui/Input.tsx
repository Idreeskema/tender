import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/cn";
import { controlBase, controlHeight, type ControlSize } from "./styles";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Sets aria-invalid and the danger border. Field sets this for you. */
  invalid?: boolean;
  size?: ControlSize;
  /** 16px icon shown inside the left edge. */
  leftIcon?: ReactNode;
  /** Node inside the right edge (e.g. a show/hide button or Kbd hint). */
  rightSlot?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ invalid, size = "md", leftIcon, rightSlot, className, ref, ...rest }: InputProps) {
  const input = (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        controlBase,
        controlHeight[size],
        leftIcon ? "pl-9" : "",
        rightSlot ? "pr-10" : "",
        className,
      )}
      {...rest}
    />
  );
  if (!leftIcon && !rightSlot) return input;
  return (
    <div className="relative w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-2" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      {input}
      {rightSlot && <span className="absolute inset-y-0 right-2 flex items-center">{rightSlot}</span>}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ invalid, className, rows = 4, ref, ...rest }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, "min-h-24 px-3 py-3 resize-y", className)}
      {...rest}
    />
  );
}
