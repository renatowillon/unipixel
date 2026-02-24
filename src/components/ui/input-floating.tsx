"use client";

import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
};

export const FloatingInput = forwardRef<HTMLInputElement, InputProps>(function FloatingInput(
  { className, label, id, ...props },
  ref,
) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;

  return (
    <div className="group relative">
      <input
        ref={ref}
        id={inputId}
        placeholder=" "
        className={cn(
          "peer h-12 w-full rounded-xl border border-[var(--border-color)] bg-transparent px-4 pt-4 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]",
          className,
        )}
        {...props}
      />
      <label
        htmlFor={inputId}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 bg-[var(--surface)] px-1 text-sm text-[var(--text-secondary)] transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:text-xs peer-focus:text-[var(--primary)] peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs"
      >
        {label}
      </label>
    </div>
  );
});

export const FloatingTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function FloatingTextarea({ className, label, id, ...props }, ref) {
    const fallbackId = useId();
    const inputId = id ?? fallbackId;

    return (
      <div className="group relative">
        <textarea
          ref={ref}
          id={inputId}
          placeholder=" "
          className={cn(
            "peer min-h-28 w-full rounded-xl border border-[var(--border-color)] bg-transparent px-4 pt-6 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]",
            className,
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className="pointer-events-none absolute left-4 top-6 -translate-y-1/2 bg-[var(--surface)] px-1 text-sm text-[var(--text-secondary)] transition-all duration-200 peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:text-xs peer-focus:text-[var(--primary)] peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs"
        >
          {label}
        </label>
      </div>
    );
  },
);
