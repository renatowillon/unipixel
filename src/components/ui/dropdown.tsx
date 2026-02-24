"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Item = {
  label: string;
  onClick: () => void;
  danger?: boolean;
};

type Props = {
  trigger: ReactNode;
  items: Item[];
  align?: "left" | "right";
};

export function Dropdown({ trigger, items, align = "right" }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((prev) => !prev)}>
        {trigger}
      </button>
      {open ? (
        <div
          className={cn(
            "absolute top-full z-20 mt-2 w-44 rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-1 shadow-[var(--elevation-2)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick();
                setOpen(false);
              }}
              className={cn(
                "flex w-full rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-[var(--surface-secondary)]",
                item.danger ? "text-red-600" : "text-[var(--text-primary)]",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
