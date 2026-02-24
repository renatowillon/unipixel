"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function Modal({ open, title, description, onClose, children, footer }: Props) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Fechar modal"
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] p-6 shadow-[var(--elevation-2)]",
          "animate-[fade-in_200ms_ease-out]",
        )}
      >
        <div className="mb-4 space-y-1">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
          {description ? (
            <p className="text-sm text-[var(--text-secondary)]">{description}</p>
          ) : null}
        </div>
        <div>{children}</div>
        {footer ? <div className="mt-5 flex items-center justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}
