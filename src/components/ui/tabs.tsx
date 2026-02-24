"use client";

import { cn } from "@/lib/utils";

type Tab<T extends string> = {
  key: T;
  label: string;
};

type Props<T extends string> = {
  tabs: Array<Tab<T>>;
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, value, onChange }: Props<T>) {
  return (
    <div className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--surface-secondary)] p-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
            value === tab.key
              ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--elevation-1)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
