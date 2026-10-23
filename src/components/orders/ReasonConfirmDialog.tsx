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

interface ReasonConfirmDialogProps {
  triggerLabel: string;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  /** The "back out" button, e.g. "Keep order". */
  cancelLabel: string;
  reasonPlaceholder?: string;
  pending: boolean;
  /**
   * Runs the action. Resolve to close the dialog; reject to keep it open (the
   * mutation's own onError has already said why).
   */
  onConfirm: (reason: string | undefined) => Promise<unknown>;
}

/**
 * Confirm step for the irreversible order actions — cancel, cancel item,
 * refund — with an optional free-text reason that is stored on the order.
 */
export default function ReasonConfirmDialog({
  triggerLabel,
  title,
  description,
  confirmLabel,
  cancelLabel,
  reasonPlaceholder,
  pending,
  onConfirm,
}: ReasonConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  const confirm = async (event: React.MouseEvent) => {
    // Radix closes the dialog as soon as Action is clicked. Hold it open until
    // the request settles, so a failure stays next to the button that caused
    // it and a slow refund can't be double-submitted from the page behind.
    event.preventDefault();
    try {
      await onConfirm(reason.trim() || undefined);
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
            Reason <span className="font-normal text-ink-meta">(optional)</span>
          </Label>
          <Textarea
            disabled={pending}
            id={reasonId}
            maxLength={500}
            onChange={(event) => setReason(event.target.value)}
            placeholder={reasonPlaceholder}
            value={reason}
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }))}
            disabled={pending}
            onClick={(event) => void confirm(event)}
          >
            {pending ? "Working…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
