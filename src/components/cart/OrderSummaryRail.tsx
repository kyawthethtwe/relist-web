"use client";

import { summarise } from "@/components/cart/cart-groups";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/services/stores/cart";
import { Check, ShieldCheck } from "lucide-react";
import React from "react";
import { toast } from "sonner";

// Only what the platform does today: no escrow, return postage or identity
// checks exist
const GUARANTEES = [
  "Full refund if you cancel before it ships",
  "Card payment processed securely by Stripe",
  "Support reviews any problem with your order",
];

/**
 * The design prices a delivery line and a buyer-protection fee into the total.
 * `revibe-core` charges neither: the payment intent is created from the
 * transaction, whose `totalAmount` is the sum of the item prices. The delivery
 * row states what is actually true and the total stays equal to the subtotal.
 * The buyer-protection row was removed: no protection scheme exists.
 *
 * Once the order exists, `orderTotal` (the transaction's `totalAmount`, what
 * Stripe will charge) replaces the cart's sum. Cart prices are captured at
 * add-to-cart time and the server prices the order at today's listing price,
 * so the two can differ.
 *
 * TODO: when a delivery fee model exists on the backend, price that row from it.
 */
const OrderSummaryRail = ({
  items,
  fulfilment,
  primaryLabel,
  onPrimary,
  primaryFormId,
  primaryDisabled,
  primaryPending,
  orderTotal,
}: {
  items: CartItem[];
  fulfilment?: "ship" | "pickup";
  primaryLabel: string;
  onPrimary?: () => void;
  /** Submits a form rendered elsewhere in the page, via the HTML `form=` attribute. */
  primaryFormId?: string;
  primaryDisabled?: boolean;
  primaryPending?: boolean;
  orderTotal?: number;
}) => {
  const { itemCount, subtotal: cartSubtotal, saved } = summarise(items);
  const subtotal = orderTotal ?? cartSubtotal;
  // Compared in satang: both are float sums of prices
  const repriced =
    orderTotal !== undefined && Math.round(orderTotal * 100) !== Math.round(cartSubtotal * 100);
  const [code, setCode] = React.useState("");

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-[92px]">
      <div className="overflow-hidden rounded-[18px] border border-line bg-white">
        <h2 className="border-b border-line-soft px-6 py-5 text-[17px] font-extrabold tracking-[-0.025em]">
          Order summary
        </h2>

        <div className="flex flex-col gap-[13px] px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14.5px] text-ink-muted">
              {itemCount} item{itemCount === 1 ? "" : "s"}
            </span>
            <span className="text-[14.5px] font-semibold">{formatMoney(subtotal)}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[14.5px] text-ink-muted">
              {fulfilment === "pickup" ? "Pickup" : "Delivery"}
            </span>
            <span
              className={cn(
                "text-[14.5px] font-semibold",
                fulfilment === "pickup" ? "text-lime-dark" : "text-ink"
              )}
            >
              {fulfilment === "pickup" ? "Free" : "Arranged with the seller"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line-soft pt-[13px]">
            <span className="text-[16px] font-extrabold tracking-[-0.02em]">Total</span>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-[26px] font-black leading-none tracking-[-0.035em]">
                {formatMoney(subtotal)}
              </span>
              {repriced ? (
                <span className="text-right text-[12px] leading-[1.35] text-ink-meta">
                  Updated to today&apos;s listing prices (was {formatMoney(cartSubtotal)})
                </span>
              ) : (
                saved > 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-lime-dark">
                    You saved {formatMoney(saved)}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-[11px] px-6 pb-[22px]">
          <button
            className="h-[52px] w-full rounded-full bg-lime text-[16.5px] font-bold text-ink transition-colors hover:bg-lime-hover disabled:cursor-not-allowed disabled:opacity-50"
            disabled={primaryDisabled || primaryPending}
            form={primaryFormId}
            onClick={onPrimary}
            type={primaryFormId ? "submit" : "button"}
          >
            {primaryPending ? "Working…" : primaryLabel}
          </button>
          <div className="flex items-center gap-2 rounded-[10px] bg-paper px-3.5 py-[11px]">
            <ShieldCheck className="h-[15px] w-[15px] flex-none text-lime-dark" strokeWidth={2.1} />
            <span className="text-[12.5px] leading-[1.4] text-ink-soft">
              You&apos;re charged when you pay. Cancel before it ships for a full refund.
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-[16px] border border-line bg-white px-[22px] py-[18px]">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">
          Discount code
        </span>
        <div className="flex gap-2">
          <input
            className="h-[42px] min-w-0 flex-1 rounded-[10px] border border-line px-3.5 text-[14px] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink"
            onChange={(event) => setCode(event.target.value)}
            placeholder="Enter code"
            value={code}
          />
          <button
            className="h-[42px] flex-none rounded-full border-[1.5px] border-ink px-[18px] text-[14px] font-bold text-ink transition-colors hover:bg-line-soft disabled:opacity-40"
            disabled={!code.trim()}
            /* TODO: STATIC — there is no promo/discount model on the backend. */
            onClick={() => toast.info("Discount codes aren't live yet.")}
            type="button"
          >
            Apply
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 rounded-[16px] border border-line bg-white px-[22px] py-[18px]">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">
          Every order includes
        </span>
        {GUARANTEES.map((line) => (
          <div className="flex gap-[11px]" key={line}>
            <Check className="mt-0.5 h-4 w-4 flex-none text-lime-dark" strokeWidth={2.4} />
            <span className="text-[13.5px] leading-[1.45] text-ink-soft">{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderSummaryRail;
