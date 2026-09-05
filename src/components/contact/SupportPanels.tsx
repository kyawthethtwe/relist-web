"use client";

import {
  DISPUTE_OUTCOMES,
  PANEL_META,
  RETURN_REASONS,
  RETURN_STEPS,
  SAMPLE_CHAT,
  SAMPLE_DISPUTE_ORDER,
  SAMPLE_RETURN_ITEM,
  SAMPLE_THREAD,
  SAMPLE_TRACKED_ORDER,
  type PanelKey,
} from "@/components/contact/contact-static";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, ImageIcon, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";

/*
 * TODO: STATIC — none of these five flows has a backend. `revibe-core` has no
 * order-lookup-by-reference, no returns model, no buyer↔seller messaging, no
 * disputes and no live chat. Every panel below is the design rendered against
 * sample data from contact-static.ts: the controls hold real local state so the
 * flows can be walked, but nothing is submitted and every action toasts
 * honestly. Where a real feature does exist the panel links out to it
 * (Track → /dashboard/purchases).
 */

const notLive = (what: string) => () => toast.info(`${what} isn't live yet.`);

const PILL_BASE =
  "h-[38px] rounded-full border-[1.5px] px-4 text-[14px] font-semibold transition-colors";
const pillOn = "border-ink bg-ink text-paper";
const pillOff = "border-line-strong text-ink-soft hover:border-ink";

const SECTION_LABEL = "text-[15px] font-bold tracking-[-0.015em]";
const INPUT =
  "h-12 w-full rounded-[11px] border border-line bg-white px-4 text-[15px] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink";
const TEXTAREA =
  "w-full resize-y rounded-[11px] border border-line bg-white px-4 py-3.5 text-[14.5px] leading-[1.55] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink";
const PRIMARY =
  "h-[52px] rounded-full bg-lime text-[16.5px] font-bold text-ink transition-colors hover:bg-lime-hover";

/* ------------------------------------------------------------------ track */

const TrackPanel = ({ onMessage }: { onMessage: () => void }) => (
  <div className="flex flex-col gap-5 px-[26px] pb-[26px] pt-6">
    <div className="flex gap-2.5">
      <input className={INPUT} placeholder="Order number, e.g. #RL-48210" type="text" />
      <button
        className="h-12 flex-none rounded-full bg-lime px-[22px] text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
        onClick={notLive("Order lookup")}
        type="button"
      >
        Track
      </button>
    </div>

    <div className="overflow-hidden rounded-[14px] border border-line bg-white">
      <div className="flex items-center gap-3.5 border-b border-line-soft px-5 py-[18px]">
        <span className="flex h-[52px] w-[52px] flex-none items-center justify-center rounded-[10px] bg-mist">
          <ImageIcon className="h-[19px] w-[19px] text-line-hover" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            {SAMPLE_TRACKED_ORDER.reference}
          </span>
          <span className="truncate text-[15.5px] font-bold tracking-[-0.015em]">
            {SAMPLE_TRACKED_ORDER.title}
          </span>
        </div>
        <span className="flex-none rounded-full bg-limewash px-[11px] py-[5px] font-mono text-[9.5px] uppercase tracking-[0.12em] text-limewash-foreground">
          {SAMPLE_TRACKED_ORDER.status}
        </span>
      </div>

      <div className="flex flex-col p-5">
        {SAMPLE_TRACKED_ORDER.steps.map((step, index) => {
          const isLast = index === SAMPLE_TRACKED_ORDER.steps.length - 1;
          return (
            <div className="flex gap-3.5" key={step.label}>
              <div className="flex w-[18px] flex-none flex-col items-center">
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full",
                    step.done ? "bg-lime" : "bg-line-track"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      step.done ? "bg-ink" : "bg-line-hover"
                    )}
                  />
                </span>
                {!isLast && (
                  <span
                    className={cn(
                      "w-0.5 flex-1",
                      SAMPLE_TRACKED_ORDER.steps[index + 1]?.done ? "bg-lime" : "bg-line-track"
                    )}
                  />
                )}
              </div>
              <div className={cn("flex flex-1 flex-col gap-1", !isLast && "pb-5")}>
                <span
                  className={cn(
                    "text-[14.5px] font-bold",
                    step.done ? "text-ink" : "text-paper-faint"
                  )}
                >
                  {step.label}
                </span>
                <span className="font-mono text-[10.5px] text-paper-faint">{step.when}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    <div className="flex flex-col gap-2.5 sm:flex-row">
      {/* The one real destination on this panel. */}
      <Link
        className="flex h-[46px] flex-1 items-center justify-center rounded-full border-[1.5px] border-ink text-[14.5px] font-bold text-ink transition-colors hover:bg-line-soft"
        href="/dashboard/purchases"
      >
        See your real orders
      </Link>
      <button
        className="h-[46px] flex-1 rounded-full border-[1.5px] border-line-strong text-[14.5px] font-bold text-ink transition-colors hover:border-ink"
        onClick={onMessage}
        type="button"
      >
        Message the seller
      </button>
    </div>
  </div>
);

/* ----------------------------------------------------------------- return */

const ReturnPanel = () => {
  const [reason, setReason] = React.useState("not-described");
  const isChangedMind = reason === "changed-mind";

  return (
    <div className="flex flex-col gap-[22px] px-[26px] pb-[26px] pt-6">
      <div className="flex items-center gap-3.5 rounded-[13px] border border-line bg-white px-[18px] py-4">
        <span className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[9px] bg-mist">
          <ImageIcon className="h-[18px] w-[18px] text-line-hover" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[15px] font-bold tracking-[-0.015em]">
            {SAMPLE_RETURN_ITEM.title}
          </span>
          <span className="text-[12.5px] text-ink-meta">{SAMPLE_RETURN_ITEM.meta}</span>
        </div>
        <button
          className="flex-none text-[13px] font-bold text-lime-dark hover:underline"
          onClick={notLive("Item selection")}
          type="button"
        >
          Change item
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <span className={SECTION_LABEL}>Why are you returning it?</span>
        <div className="flex flex-wrap gap-2">
          {RETURN_REASONS.map((option) => (
            <button
              className={cn(
                PILL_BASE,
                "h-9 px-[15px] text-[13.5px]",
                option.key === reason ? pillOn : pillOff
              )}
              key={option.key}
              onClick={() => setReason(option.key)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
        <div
          className={cn(
            "rounded-[10px] px-[15px] py-3",
            isChangedMind
              ? "bg-amberwash text-amberwash-foreground"
              : "bg-limewash text-limewash-foreground"
          )}
        >
          <span className="text-[13px] leading-[1.5]">
            {isChangedMind
              ? "Buyer protection does not cover change of mind — the seller can decline, and you pay return postage."
              : "Covered by buyer protection. Your payment stays in escrow until this is resolved."}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className={SECTION_LABEL}>Anything the seller should know?</span>
        <textarea
          className={cn(TEXTAREA, "min-h-[88px]")}
          placeholder="Optional — a sentence is plenty."
        />
      </div>

      <div className="flex flex-col gap-3 rounded-[13px] border border-line bg-white px-5 py-[18px]">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">
          What happens next
        </span>
        <div className="flex flex-col gap-2.5">
          {RETURN_STEPS.map((step, index) => (
            <div className="flex items-start gap-2.5" key={step}>
              <span className="flex-none pt-px font-mono text-[11px] text-lime-dark">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[13.5px] leading-[1.45] text-ink-soft">{step}</span>
            </div>
          ))}
        </div>
      </div>

      <button className={cn(PRIMARY, "w-full")} onClick={notLive("Returns")} type="button">
        Request return label
      </button>
    </div>
  );
};

/* ---------------------------------------------------------------- message */

const ChatComposer = ({
  quickReplies,
  placeholder,
  footnote,
  onSend,
}: {
  quickReplies: string[];
  placeholder: string;
  footnote: string;
  onSend: () => void;
}) => {
  const [draft, setDraft] = React.useState("");

  return (
    <div className="flex flex-col gap-3 border-t border-line-soft bg-white px-[26px] pb-6 pt-4">
      <div className="flex flex-wrap gap-[7px]">
        {quickReplies.map((reply) => (
          <button
            className="rounded-full border border-line px-3 py-[7px] text-[12.5px] font-semibold transition-colors hover:border-ink"
            key={reply}
            onClick={() => setDraft(reply)}
            type="button"
          >
            {reply}
          </button>
        ))}
      </div>
      <div className="flex items-end gap-2.5">
        <textarea
          className={cn(TEXTAREA, "min-h-[46px] py-3")}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          value={draft}
        />
        <button
          aria-label="Send"
          className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full bg-lime transition-colors hover:bg-lime-hover disabled:opacity-40"
          disabled={!draft.trim()}
          onClick={() => {
            setDraft("");
            onSend();
          }}
          type="button"
        >
          <ArrowRight className="h-[18px] w-[18px] text-ink" strokeWidth={2.2} />
        </button>
      </div>
      <span className="text-[12px] text-ink-faint">{footnote}</span>
    </div>
  );
};

const MessagePanel = () => (
  <div className="flex flex-col">
    <div className="flex items-center gap-3 border-b border-line-soft bg-white px-[26px] py-4">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-lime text-[14px] font-extrabold text-ink">
        {SAMPLE_THREAD.initials}
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-[7px]">
          <span className="text-[15.5px] font-extrabold tracking-[-0.02em]">
            {SAMPLE_THREAD.seller}
          </span>
          <ShieldCheck className="h-[13px] w-[13px] text-lime-dark" strokeWidth={2.2} />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
          {SAMPLE_THREAD.replyTime}
        </span>
      </div>
      <span className="flex-none rounded-full bg-wash px-[11px] py-[5px] font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-muted">
        {SAMPLE_THREAD.reference}
      </span>
    </div>

    <div className="flex flex-col gap-3.5 px-[26px] py-[22px]">
      <span className="self-center rounded-full bg-line-track px-3 py-[5px] font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-meta">
        {SAMPLE_THREAD.dayLabel}
      </span>
      {SAMPLE_THREAD.messages.map((message) => {
        const isYou = message.from === "you";
        return (
          <div
            className={cn(
              "flex max-w-[76%] flex-col gap-1.5 px-4 py-3.5",
              isYou
                ? "self-end rounded-[14px] rounded-br-[4px] bg-ink"
                : "self-start rounded-[14px] rounded-bl-[4px] border border-line bg-white"
            )}
            key={message.id}
          >
            <span className={cn("text-[14.5px] leading-[1.5]", isYou ? "text-paper" : "text-ink")}>
              {message.body}
            </span>
            <span className="font-mono text-[9.5px] text-paper-faint">{message.meta}</span>
          </div>
        );
      })}
    </div>

    <ChatComposer
      footnote="Keep it on Relist — payments outside the app aren't protected."
      onSend={notLive("Seller messaging")}
      placeholder="Write a message…"
      quickReplies={SAMPLE_THREAD.quickReplies}
    />
  </div>
);

/* ---------------------------------------------------------------- dispute */

const DisputePanel = () => {
  const [outcome, setOutcome] = React.useState(DISPUTE_OUTCOMES[0]);

  return (
    <div className="flex flex-col gap-[22px] px-[26px] pb-[26px] pt-6">
      <div className="flex items-start gap-3 rounded-[12px] bg-ink px-4 py-3.5">
        <ShieldCheck className="mt-0.5 h-[17px] w-[17px] flex-none text-lime" strokeWidth={2.1} />
        <span className="text-[13.5px] leading-[1.5] text-[hsl(var(--relist-line-strong))]">
          Your {SAMPLE_DISPUTE_ORDER.escrowAmount} stays in escrow while this is open. The seller
          has 48 hours to respond before we step in.
        </span>
      </div>

      <div className="flex flex-col gap-3.5">
        <span className={SECTION_LABEL}>Which order?</span>
        <div className="flex items-center gap-3.5 rounded-[13px] border-[1.5px] border-ink bg-white px-[18px] py-4">
          <span className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[9px] bg-mist">
            <ImageIcon className="h-[18px] w-[18px] text-line-hover" strokeWidth={1.8} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[15px] font-bold tracking-[-0.015em]">
              {SAMPLE_DISPUTE_ORDER.title}
            </span>
            <span className="truncate text-[12.5px] text-ink-meta">
              {SAMPLE_DISPUTE_ORDER.meta}
            </span>
          </div>
          <Check className="h-[17px] w-[17px] flex-none text-lime-dark" strokeWidth={2.6} />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className={SECTION_LABEL}>What&rsquo;s wrong with it?</span>
        <textarea
          className={cn(TEXTAREA, "min-h-[116px]")}
          placeholder="Describe the difference between the listing and what arrived. Be specific — this is what we review."
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline gap-2">
          <span className={SECTION_LABEL}>Evidence</span>
          <span className="text-[13px] text-ink-meta">Required</span>
        </div>
        <div className="flex gap-2.5">
          <button
            className="flex h-[84px] w-[84px] flex-col items-center justify-center gap-1.5 rounded-[11px] border-[1.5px] border-dashed border-line-strong transition-colors hover:border-ink hover:bg-white"
            onClick={notLive("Evidence upload")}
            type="button"
          >
            <Plus className="h-[17px] w-[17px] text-ink-faint" strokeWidth={2.2} />
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
              Add
            </span>
          </button>
          {[0, 1].map((slot) => (
            <span
              className="flex h-[84px] w-[84px] items-center justify-center rounded-[11px] bg-mist"
              key={slot}
            >
              <ImageIcon className="h-5 w-5 text-line-hover" strokeWidth={1.8} />
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className={SECTION_LABEL}>What outcome do you want?</span>
        <div className="flex flex-wrap gap-2">
          {DISPUTE_OUTCOMES.map((option) => (
            <button
              className={cn(PILL_BASE, option === outcome ? pillOn : pillOff)}
              key={option}
              onClick={() => setOutcome(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <button className={cn(PRIMARY, "w-full")} onClick={notLive("Disputes")} type="button">
        Open dispute
      </button>
    </div>
  );
};

/* ------------------------------------------------------------------- chat */

const ChatPanel = () => (
  <div className="flex flex-col">
    <div className="flex items-center gap-3 border-b border-line-soft bg-white px-[26px] py-[15px]">
      <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-lime">
        {SAMPLE_CHAT.initials}
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-extrabold tracking-[-0.02em]">{SAMPLE_CHAT.agent}</span>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-dark" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-meta">
            {SAMPLE_CHAT.presence}
          </span>
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-3.5 px-[26px] py-[22px]">
      <div className="flex max-w-[78%] flex-col gap-1.5 self-start rounded-[14px] rounded-bl-[4px] border border-line bg-white px-4 py-3.5">
        <span className="text-[14.5px] leading-[1.5]">{SAMPLE_CHAT.greeting}</span>
        <span className="font-mono text-[9.5px] text-paper-faint">Support · just now</span>
      </div>
    </div>

    <ChatComposer
      footnote="Transcript is emailed to you when the chat ends."
      onSend={notLive("Live chat")}
      placeholder="Type your message…"
      quickReplies={SAMPLE_CHAT.quickReplies}
    />
  </div>
);

/* ------------------------------------------------------------------ shell */

const SupportPanels = ({
  panel,
  onOpenChange,
  onSwitch,
}: {
  panel: PanelKey | null;
  onOpenChange: (open: boolean) => void;
  onSwitch: (key: PanelKey) => void;
}) => {
  const meta = panel ? PANEL_META[panel] : null;

  return (
    <Dialog onOpenChange={onOpenChange} open={Boolean(panel)}>
      <DialogContent
        className="max-h-[calc(100vh-6rem)] max-w-[620px] gap-0 overflow-y-auto rounded-[20px] border-line bg-paper p-0 sm:max-w-[620px]"
        showCloseButton={false}
      >
        <div className="sticky top-0 z-10 flex items-center gap-4 border-b border-line bg-white px-[26px] py-[22px]">
          <div className="flex flex-1 flex-col gap-1">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">
              {meta?.eyebrow}
            </span>
            <DialogTitle className="text-[23px] font-black leading-none tracking-[-0.035em]">
              {meta?.title}
            </DialogTitle>
          </div>
          <button
            aria-label="Close"
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-line transition-colors hover:border-ink hover:bg-wash"
            onClick={() => onOpenChange(false)}
            type="button"
          >
            <svg fill="none" height="15" viewBox="0 0 24 24" width="15">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.4"
              />
            </svg>
          </button>
        </div>

        {panel === "track" && <TrackPanel onMessage={() => onSwitch("message")} />}
        {panel === "return" && <ReturnPanel />}
        {panel === "message" && <MessagePanel />}
        {panel === "dispute" && <DisputePanel />}
        {panel === "chat" && <ChatPanel />}
      </DialogContent>
    </Dialog>
  );
};

export default SupportPanels;
