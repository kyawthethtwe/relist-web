import { cn } from "@/lib/utils";

/**
 * Relist mark — two arcs and a dot.
 *
 * The lime arc is the item leaving; the pale arc is it coming back. The gap is
 * deliberate: never close the circle, never rotate it (the gaps read at 12 and
 * 6 o'clock). Below 32px the centre dot drops and the stroke thickens so the
 * two arcs stay separate.
 */
export type BrandTone = "on-dark" | "on-light" | "on-lime" | "mono";

const TONES: Record<Exclude<BrandTone, "mono">, { arc: string; sweep: string; dot: string }> = {
  // On ink: full-strength lime against paper.
  "on-dark": {
    arc: "hsl(var(--relist-lime))",
    sweep: "hsl(var(--relist-paper))",
    dot: "hsl(var(--relist-lime))",
  },
  // On paper: the deeper lime, so the arc keeps contrast against a light field.
  "on-light": {
    arc: "hsl(var(--relist-lime-deep))",
    sweep: "hsl(var(--relist-ink))",
    dot: "hsl(var(--relist-lime-deep))",
  },
  // On a full-bleed lime panel: the roles invert — ink leads, near-white returns.
  "on-lime": { arc: "hsl(var(--relist-ink))", sweep: "#FBFEE9", dot: "hsl(var(--relist-ink))" },
};

export function RelistMark({
  size = 40,
  tone = "on-light",
  className,
  title,
}: {
  size?: number;
  tone?: BrandTone;
  className?: string;
  title?: string;
}) {
  // Size floor: under 32px the dot is dropped and the stroke goes heavier.
  const small = size < 32;
  const strokeWidth = small ? 16 : 13;
  const c = tone === "mono" ? null : TONES[tone];
  const arc = c ? c.arc : "currentColor";
  const sweep = c ? c.sweep : "currentColor";
  const dot = c ? c.dot : "currentColor";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={cn("shrink-0", className)}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        d={small ? "M50 22 A28 28 0 0 1 72 66" : "M50 18 A32 32 0 0 1 75 70"}
        stroke={arc}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d={small ? "M50 78 A28 28 0 0 1 28 34" : "M50 82 A32 32 0 0 1 25 30"}
        stroke={sweep}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {!small && <circle cx="50" cy="50" r="8" fill={dot} />}
    </svg>
  );
}

/**
 * Horizontal lockup. Never render below 90px wide — use <RelistMark> alone
 * beneath that, and in any circular crop.
 */
export function RelistLogo({
  size = 36,
  tone = "on-light",
  tagline = false,
  className,
}: {
  size?: number;
  tone?: BrandTone;
  tagline?: boolean;
  className?: string;
}) {
  const wordColor =
    tone === "on-dark"
      ? "text-[hsl(var(--relist-paper))]"
      : tone === "on-light" || tone === "on-lime"
        ? "text-[hsl(var(--relist-ink))]"
        : "text-current";

  return (
    <span
      className={cn("inline-flex items-center", className)}
      // Gap between mark and word tracks the mark's stroke.
      style={{ gap: `${size * 0.24}px` }}
    >
      <RelistMark size={size} tone={tone} title="Relist" />
      <span className="flex flex-col" style={{ gap: `${size * 0.1}px` }}>
        <span
          className={cn("font-display font-black leading-[0.85]", wordColor)}
          style={{ fontSize: `${size * 0.75}px`, letterSpacing: "-0.055em" }}
        >
          relist
        </span>
        {tagline && (
          <span
            className={cn(
              "font-mono uppercase leading-none",
              tone === "on-dark" ? "text-[hsl(var(--relist-paper)/0.65)]" : "text-ink-soft"
            )}
            style={{ fontSize: `${Math.max(9, size * 0.17)}px`, letterSpacing: "0.28em" }}
          >
            buy · sell · repeat
          </span>
        )}
      </span>
    </span>
  );
}

/** Stacked lockup — square placements: avatars, packaging, tote prints. */
export function RelistLogoStacked({
  size = 64,
  tone = "on-light",
  tagline = true,
  className,
}: {
  size?: number;
  tone?: BrandTone;
  tagline?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex flex-col items-center", className)}
      style={{ gap: `${size * 0.21}px` }}
    >
      <RelistMark size={size} tone={tone} title="Relist" />
      <span className="flex flex-col items-center" style={{ gap: `${size * 0.08}px` }}>
        <span
          className={cn(
            "font-display font-black leading-[0.9]",
            tone === "on-dark" ? "text-[hsl(var(--relist-paper))]" : "text-ink"
          )}
          style={{ fontSize: `${size * 0.58}px`, letterSpacing: "-0.055em" }}
        >
          relist
        </span>
        {tagline && (
          <span
            className={cn(
              "font-mono uppercase leading-none",
              tone === "on-dark" ? "text-[hsl(var(--relist-paper)/0.65)]" : "text-ink-soft"
            )}
            style={{ fontSize: `${Math.max(9, size * 0.15)}px`, letterSpacing: "0.26em" }}
          >
            buy · sell · repeat
          </span>
        )}
      </span>
    </span>
  );
}
