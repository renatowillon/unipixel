import { cn } from "@/lib/utils";

type Props = {
  name: string;
  className?: string;
};

export function Avatar({ name, className }: Props) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-primary)]",
        className,
      )}
      aria-label={name}
    >
      {initials}
    </span>
  );
}
