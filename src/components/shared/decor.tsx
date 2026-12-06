import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The zine layer. Spec 2.6 allows stickers and the marker highlight in
 * exactly three places, and none of them may sit behind or over body text,
 * forms, or the experience timeline.
 */

/** Spec 2.3: emphasis is the marker highlight or bold of the same family. */
export function MarkerHighlight({
  children,
  sweep = false,
}: {
  children: ReactNode;
  /** Sweeps in from the left instead of appearing. Hero only. */
  sweep?: boolean;
}) {
  return <span className={cn("marker", sweep && "marker-sweep")}>{children}</span>;
}

/**
 * A round logo sticker: 2px ink border, rotated up to 8 degrees. Spec 2.6.
 * `spin` is passed as a CSS variable so the pop-in keyframe can preserve the
 * rotation while it scales.
 */
export function Sticker({
  children,
  spin = 0,
  delay = 0,
  className,
  label,
}: {
  children: ReactNode;
  spin?: number;
  delay?: number;
  className?: string;
  label: string;
}) {
  return (
    <span
      aria-label={label}
      role="img"
      className={cn(
        "sticker-pop grid size-14 place-items-center rounded-pill border-2 border-ink bg-paper-raised",
        className,
      )}
      style={
        {
          "--spin": `${spin}deg`,
          transform: `rotate(${spin}deg)`,
          animationDelay: `${delay}s`,
        } as React.CSSProperties
      }
    >
      {children}
    </span>
  );
}

/** A 40px square icon tile: 2px ink border, radius 0. Spec 2.13. */
export function IconTile({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center border-2 border-ink bg-paper-raised text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Section heading. Spec 2.10 caps headlines at 8 words and budget the eyebrow
 * labels at 2 for the whole Home page, so the eyebrow is opt-in.
 */
export function SectionHeading({
  id,
  eyebrow,
  children,
  className,
  as: Tag = "h2",
}: {
  id?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {eyebrow ? (
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">{eyebrow}</p>
      ) : null}
      <Tag id={id} className="text-3xl md:text-5xl">
        {children}
      </Tag>
    </div>
  );
}

/** A single hairline rule. Spec 2.5: group with spacing or one border-t. */
export function Hairline({ className, ...props }: HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn("border-0 border-t border-line", className)} {...props} />;
}
