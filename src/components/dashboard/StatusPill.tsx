import { cn } from "@/lib/utils";

export type PillTone = "positive" | "attention" | "neutral" | "ink";

const TONES: Record<PillTone, { wrap: string; dot: string }> = {
  positive: { wrap: "bg-limewash text-limewash-foreground", dot: "bg-lime-dark" },
  attention: { wrap: "bg-amberwash text-amberwash-foreground", dot: "bg-ochre" },
  neutral: { wrap: "bg-wash text-ink-mute", dot: "bg-paper-faint" },
  ink: { wrap: "bg-ink text-paper", dot: "bg-lime" },
};

/** The design's status chip: optional dot, mono uppercase label. */
const StatusPill = ({
  label,
  tone = "neutral",
  withDot = true,
  className,
}: {
  label: string;
  tone?: PillTone;
  withDot?: boolean;
  className?: string;
}) => {
  const styles = TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-[5px] rounded-full px-[9px] py-[3px] font-mono text-[9px] uppercase tracking-[0.12em]",
        styles.wrap,
        className
      )}
    >
      {withDot && <span className={cn("h-[5px] w-[5px] flex-none rounded-full", styles.dot)} />}
      {label}
    </span>
  );
};

export default StatusPill;
