import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Status dot + label — restrained green/amber/red accents             */
/* ------------------------------------------------------------------ */

export type StatusTone = "green" | "amber" | "red" | "muted";

const TONE_DOT: Record<StatusTone, string> = {
  green: "bg-term-green",
  amber: "bg-term-amber",
  red: "bg-term-red",
  muted: "bg-term-faint",
};

const TONE_TEXT: Record<StatusTone, string> = {
  green: "text-term-green",
  amber: "text-term-amber",
  red: "text-term-red",
  muted: "text-term-muted",
};

export function StatusDot({
  tone = "green",
  label,
  pulse = false,
  className,
}: {
  tone?: StatusTone;
  label?: string;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider",
        TONE_TEXT[tone],
        className,
      )}
    >
      <span
        className={cn(
          "relative inline-flex size-1.5 shrink-0 rounded-full",
          TONE_DOT[tone],
          pulse && "animate-pulse",
        )}
      />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Terminal window frame                                               */
/* ------------------------------------------------------------------ */

export function TerminalWindow({
  title,
  status,
  children,
  className,
  bodyClassName,
  bare = false,
}: {
  title?: string;
  status?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Bare mode: no title bar, just the bordered box */
  bare?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-term-line bg-term-paper/70 shadow-[0_1px_0_oklch(0.26_0.012_75/0.06),0_8px_24px_-16px_oklch(0.26_0.012_75/0.25)]",
        className,
      )}
    >
      {!bare && (
        <div className="flex items-center justify-between gap-3 border-b border-term-line bg-term-soft/70 px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full border border-term-line bg-term-paper" />
            <span className="size-2 rounded-full border border-term-line bg-term-paper" />
            <span className="size-2 rounded-full border border-term-line bg-term-paper" />
          </div>
          {title && (
            <span className="truncate font-mono text-[11px] tracking-wide text-term-muted">
              {title}
            </span>
          )}
          <span className="min-w-14 text-right">{status}</span>
        </div>
      )}
      <div className={cn("font-mono text-[13px] leading-relaxed", bodyClassName)}>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section header (landing + dashboard)                                */
/* ------------------------------------------------------------------ */

export function SectionHeader({
  index,
  label,
  title,
  description,
  className,
}: {
  index?: string;
  label: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-term-green">
        {index ? `${index} // ` : ""}
        {label}
      </p>
      <h2 className="mt-2 font-mono text-2xl font-bold tracking-tight text-term-ink sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 font-mono text-sm leading-relaxed text-term-muted">
          {description}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Prompt line helper                                                  */
/* ------------------------------------------------------------------ */

export function Prompt({ children }: { children?: ReactNode }) {
  return (
    <span className="text-term-green">
      <span className="select-none">$ </span>
      {children}
    </span>
  );
}
