"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import React, { useId, useState } from "react";

interface BaseProps {
  triggerLabel: string;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  /** The "back out" button, e.g. "Keep order". */
  cancelLabel: string;
  reasonPlaceholder?: string;
  pending: boolean;
}

/**
 * `onConfirm` runs the action. Resolve to close the dialog; reject to keep it
 * open (the mutation's own onError has already said why). With
 * `reasonRequired` the API refuses an empty reason, so confirm stays disabled
 * until there is one and the callback always gets a string.
 */
type ReasonConfirmDialogProps = BaseProps &
  (
    | { reasonRequired?: false; onConfirm: (reason: string | undefined) => Promise<unknown> }
    | { reasonRequired: true; onConfirm: (reason: string) => Promise<unknown> }
  );

/**
 * Confirm step for the irreversible order actions — cancel, cancel item,
 * refund, request a return — with a free-text reason that is stored on the
 * order: optional, except for a return.
 */
export default function ReasonConfirmDialog(props: ReasonConfirmDialogProps) {
  const {
    triggerLabel,
    title,
    description,
    confirmLabel,
    cancelLabel,
    reasonPlaceholder,
    pending,
  } = props;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();
  const hintId = useId();
  const trimmed = reason.trim();
  const missingReason = Boolean(props.reasonRequired) && !trimmed;

  const confirm = async (event: React.MouseEvent) => {
    // Radix closes the dialog as soon as Action is clicked. Hold it open until
    // the request settles, so a failure stays next to the button that caused
    // it and a slow refund can't be double-submitted from the page behind.
    event.preventDefault();
    if (missingReason) return;
    try {
      if (props.reasonRequired) await props.onConfirm(trimmed);
      else await props.onConfirm(trimmed || undefined);
    } catch {
      return;
    }
    setOpen(false);
    setReason("");
  };

  return (
    <AlertDialog
      onOpenChange={(next) => {
        // No closing mid-request: the result would land on a closed dialog
        if (!pending) setOpen(next);
      }}
      open={open}
    >
      <AlertDialogTrigger asChild>
        <Button size="sm" type="button" variant="outline">
          {triggerLabel}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-[18px] border-line bg-white sm:rounded-[18px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[20px] font-black tracking-[-0.03em] text-ink">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[14px] leading-[1.5] text-ink-muted">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <Label className="text-[13px] font-semibold text-ink" htmlFor={reasonId}>
            Reason{" "}
            <span className="font-normal text-ink-meta">
              {props.reasonRequired ? "(required)" : "(optional)"}
            </span>
          </Label>
          <Textarea
            aria-describedby={props.reasonRequired ? hintId : undefined}
            disabled={pending}
            id={reasonId}
            maxLength={500}
            onChange={(event) => setReason(event.target.value)}
            placeholder={reasonPlaceholder}
            required={props.reasonRequired}
            value={reason}
          />
          {props.reasonRequired && (
            <p className="m-0 text-[12.5px] text-ink-meta" id={hintId}>
              Up to 500 characters.
            </p>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }))}
            disabled={pending || missingReason}
            onClick={(event) => void confirm(event)}
          >
            {pending ? "Working…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
