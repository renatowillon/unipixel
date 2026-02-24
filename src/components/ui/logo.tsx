import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2", className)}>
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-bold text-white shadow-sm">
        uP
      </span>
      <span className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">uniPixel</span>
    </Link>
  );
}
