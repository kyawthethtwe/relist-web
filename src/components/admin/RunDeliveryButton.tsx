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
import { Button } from "@/components/ui/button";
import { DELIVERY_RUN_TIME, DELIVERY_RUN_ZONE, RETURN_WINDOW_DAYS } from "@/lib/order-status";
import { useRunDelivery } from "@/services/queries/usePurchasesQuery";
import { Truck } from "lucide-react";
import type React from "react";
import { useState } from "react";

/**
 * Runs the daily simulated-delivery job on demand, so a demo doesn't have to
 * wait for 11:00. Behind a confirm step because it touches every eligible
 * order at once and completes returns, which refunds real (test) money.
 */
export default function RunDeliveryButton() {
  const [open, setOpen] = useState(false);
  const runDelivery = useRunDelivery();

  const confirm = async (event: React.MouseEvent) => {
    // Radix closes on Action click; stay open until the run settles so it
    // can't be started twice from the page behind
    event.preventDefault();
    try {
      await runDelivery.mutateAsync();
    } catch {
      // onError has already said why; keep the dialog open next to it
      return;
    }
    setOpen(false);
  };

  return (
    <AlertDialog
      onOpenChange={(next) => {
        if (!runDelivery.isPending) setOpen(next);
      }}
      open={open}
    >
      <AlertDialogTrigger asChild>
        <Button className="h-10" size="sm" type="button">
          <Truck />
          Run delivery now
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-[18px] border-line bg-white sm:rounded-[18px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[20px] font-black tracking-[-0.03em] text-ink">
            Run delivery now?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[14px] leading-[1.5] text-ink-muted">
            Runs the simulated {DELIVERY_RUN_TIME} delivery job straight away: items in transit are
            delivered, paid items still processing are dispatched with a tracking number, requested
            returns are refunded and restocked, and sellers are paid out (simulated, no money moves)
            for items delivered at least {RETURN_WINDOW_DAYS} days ago. Disputed orders are skipped.
            The scheduled run still happens at {DELIVERY_RUN_TIME} ({DELIVERY_RUN_ZONE}).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={runDelivery.isPending}>Not now</AlertDialogCancel>
          <AlertDialogAction
            disabled={runDelivery.isPending}
            onClick={(event) => void confirm(event)}
          >
            {runDelivery.isPending ? "Running…" : "Run delivery"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
