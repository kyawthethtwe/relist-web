"use client";

import CheckoutSteps from "@/components/cart/CheckoutSteps";
import OrderSummaryRail from "@/components/cart/OrderSummaryRail";
import { summarise } from "@/components/cart/cart-groups";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { formatMoney } from "@/lib/money";
import { checkoutFormSchema, type CheckoutFormData } from "@/lib/schema";
import { cn } from "@/lib/utils";
import {
  useCreatePaymentIntent,
  useCreateTransaction,
  useReleaseTransaction,
} from "@/services/queries/paymentQueries";
import { useCartStore } from "@/services/stores/cart";
import { zodResolver } from "@hookform/resolvers/zod";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";
import { AlertCircle, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const DETAILS_FORM = "checkout-details";
const PAYMENT_FORM = "checkout-payment";

const CARD = "overflow-hidden rounded-[16px] border border-line bg-white";
const CARD_HEAD =
  "flex items-center gap-[11px] border-b border-line-soft px-[22px] py-[18px] text-[16.5px] font-extrabold tracking-[-0.02em]";
const STEP_DOT =
  "flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-ink font-mono text-[10.5px] text-lime";
const FIELD_LABEL = "font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint";
const FIELD =
  "h-[46px] w-full rounded-[10px] border border-line px-[15px] text-[15px] outline-none transition-colors placeholder:text-[hsl(var(--relist-ink-faint))] focus:border-ink";
const ERROR = "text-[12.5px] font-semibold text-danger";

export default function Checkout() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const { items: cartItems, instantBuyItem, clearCart, setInstantBuyItem } = useCartStore();

  const items = instantBuyItem ? [instantBuyItem] : cartItems;
  const { subtotal, sellerCount } = summarise(items);

  const createTransactionMutation = useCreateTransaction();
  const createPaymentIntentMutation = useCreatePaymentIntent();
  const releaseTransactionMutation = useReleaseTransaction();

  const form = useForm<CheckoutFormData>({
    defaultValues: {
      fulfilment: "ship",
      email: "",
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      phone: "",
    },
    resolver: zodResolver(checkoutFormSchema),
  });

  const { register, handleSubmit, setValue, formState } = form;
  // Not `form.watch()`: the React Compiler cannot memoize it, which would
  // de-optimise this whole page. Local state drives the render; setValue keeps
  // the schema's superRefine in sync.
  const [fulfilment, setFulfilment] = useState<"ship" | "pickup">("ship");
  const isShipping = fulfilment === "ship";
  const errors = formState.errors;

  const chooseFulfilment = (next: "ship" | "pickup") => {
    setFulfilment(next);
    setValue("fulfilment", next, { shouldValidate: formState.isSubmitted });
  };

  const onSubmitDetails = async (data: CheckoutFormData) => {
    try {
      setError(null);

      const address = isShipping
        ? `${data.address}, ${data.city}, ${data.state} ${data.zipCode}, ${data.country}`
        : "Collect from a Relist pickup point";

      const transaction = await createTransactionMutation.mutateAsync({
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        shippingInfo: {
          recipientName: `${data.firstName} ${data.lastName}`,
          phone: data.phone,
          address,
          // The backend has no fulfilment field, so the choice rides along in
          // the free-text note beside the contact email.
          notes: isShipping ? data.email : `${data.email} · Pickup`,
        },
      });

      const paymentData = await createPaymentIntentMutation
        .mutateAsync({ transactionId: transaction.id })
        .catch(async (err: unknown) => {
          // The order has already taken the items off sale, and nothing can pay
          // for it now. Cancel it instead of leaving them hidden until the
          // 30-minute expiry sweep — which also blocked the buyer's own retry.
          // Best effort: if this fails too, the sweep still releases them.
          await releaseTransactionMutation.mutateAsync(transaction.id).catch(() => undefined);
          throw err;
        });

      setTransactionId(transaction.id);
      setClientSecret(paymentData.clientSecret);
    } catch (err) {
      // Axios's own message is only "Request failed with status code 400"; the
      // reason (e.g. the item is still held by an unpaid order) is in the body.
      const apiMessage = axios.isAxiosError<{ message?: string | string[] }>(err)
        ? err.response?.data?.message
        : undefined;
      const errorMessage =
        (Array.isArray(apiMessage) ? apiMessage.join(", ") : apiMessage) ||
        (err instanceof Error ? err.message : "Failed to process order");
      setError(errorMessage);
      // The banner sits above the form, while the button that got us here is
      // in the summary rail — usually scrolled well below it.
      window.scrollTo({ top: 0, behavior: "smooth" });
      console.error("Transaction creation failed:", err);
    }
  };

  const handlePaymentSuccess = () => {
    if (instantBuyItem) setInstantBuyItem(null);
    else clearCart();
    router.push(`/order-confirmation/${transactionId}`);
  };

  // Includes the release: a retry sent before the stock is back would find the
  // items still held and fail as "not available".
  const creating =
    createTransactionMutation.isPending ||
    createPaymentIntentMutation.isPending ||
    releaseTransactionMutation.isPending;
  const readyToPay = Boolean(clientSecret && transactionId);

  if (items.length === 0) {
    return (
      <div className="bg-paper">
        <div className="shell-wide pb-[90px]">
          <CheckoutSteps current="checkout" />
          <div className="mt-[26px] rounded-[16px] border border-line bg-white p-12 text-center">
            <h1 className="m-0 text-[26px] font-black tracking-[-0.035em]">Nothing to check out</h1>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
              Your basket is empty, so there is nothing to pay for yet.
            </p>
            <Link
              className="mt-6 inline-flex h-11 items-center rounded-full bg-lime px-6 text-[15px] font-bold text-ink transition-colors hover:bg-lime-hover"
              href="/products"
            >
              Browse listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper">
      <div className="shell-wide">
        <CheckoutSteps current="checkout" />

        <div className="grid items-start gap-8 pb-[90px] pt-[26px] lg:grid-cols-[minmax(0,1fr)_392px]">
          <div className="flex flex-col gap-[22px]">
            <h1 className="m-0 text-[28px] font-black leading-none tracking-[-0.045em] md:text-[36px]">
              Checkout
            </h1>

            {error && (
              <div className="flex items-start gap-2.5 rounded-[13px] border border-danger-line bg-white px-4 py-3.5">
                <AlertCircle
                  className="mt-0.5 h-[17px] w-[17px] flex-none text-danger"
                  strokeWidth={2.1}
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-bold text-danger">
                    Could not start the order
                  </span>
                  <span className="text-[13.5px] text-ink-muted">{error}</span>
                </div>
              </div>
            )}

            <form
              className="flex flex-col gap-[22px]"
              id={DETAILS_FORM}
              onSubmit={(event) => void handleSubmit(onSubmitDetails)(event)}
            >
              <section className={CARD}>
                <h2 className={CARD_HEAD}>
                  <span className={STEP_DOT}>1</span>
                  How do you want it?
                </h2>
                <div className="flex flex-col gap-3 px-[22px] py-5">
                  {[
                    {
                      value: "ship" as const,
                      title: "Ship to me",
                      note: "Tracked courier, arranged with the seller",
                      price: "Set at handover",
                      priceTone: "text-ink",
                    },
                    {
                      value: "pickup" as const,
                      title: "Collect from a pickup point",
                      note: "Meet at a staffed collection point near the seller",
                      price: "Free",
                      priceTone: "text-lime-dark",
                    },
                  ].map((option) => {
                    const active = fulfilment === option.value;
                    return (
                      <button
                        aria-pressed={active}
                        className={cn(
                          "flex items-center gap-3.5 rounded-[13px] border-[1.5px] px-5 py-[18px] text-left transition-colors",
                          active ? "border-ink bg-rowwash" : "border-line hover:border-line-hover"
                        )}
                        key={option.value}
                        onClick={() => chooseFulfilment(option.value)}
                        type="button"
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 flex-none items-center justify-center rounded-full border-2",
                            active ? "border-ink" : "border-line-control"
                          )}
                        >
                          {active && <span className="h-[9px] w-[9px] rounded-full bg-lime" />}
                        </span>
                        <span className="flex flex-1 flex-col gap-0.5">
                          <span className="text-[15.5px] font-bold tracking-[-0.015em]">
                            {option.title}
                          </span>
                          <span className="text-[13px] text-ink-meta">{option.note}</span>
                        </span>
                        <span className={cn("text-[15px] font-extrabold", option.priceTone)}>
                          {option.price}
                        </span>
                      </button>
                    );
                  })}

                  <div className="flex items-center gap-2.5 rounded-[10px] bg-paper px-3.5 py-[11px]">
                    <Clock
                      className="h-[15px] w-[15px] flex-none text-lime-dark"
                      strokeWidth={2.1}
                    />
                    <span className="text-[13px] text-ink-soft">
                      {isShipping
                        ? sellerCount > 1
                          ? `${sellerCount} sellers means ${sellerCount} parcels — they may arrive on different days.`
                          : "Delivery is arranged directly with the seller once payment is held."
                        : "Bring photo ID. The seller confirms a collection point after payment is held."}
                    </span>
                  </div>
                </div>
              </section>

              {/*
               * The design drops this whole card for pickup, but the backend's
               * shippingInstructions still needs a name and phone for the
               * handover — and hiding required fields left the form failing
               * validation with nowhere to show the errors. So the card always
               * renders the contact block; only the postal address is
               * conditional.
               */}
              <section className={CARD}>
                <h2 className={CARD_HEAD}>
                  <span className={STEP_DOT}>2</span>
                  {isShipping ? "Delivery address" : "Who's collecting?"}
                </h2>
                <div className="flex flex-col gap-4 px-[22px] py-5">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <span className={FIELD_LABEL}>First name</span>
                      <input className={FIELD} placeholder="Jame" {...register("firstName")} />
                      {errors.firstName && (
                        <span className={ERROR}>{errors.firstName.message}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className={FIELD_LABEL}>Last name</span>
                      <input className={FIELD} placeholder="Mercer" {...register("lastName")} />
                      {errors.lastName && <span className={ERROR}>{errors.lastName.message}</span>}
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <span className={FIELD_LABEL}>Email</span>
                      <input
                        className={FIELD}
                        placeholder="you@example.com"
                        type="email"
                        {...register("email")}
                      />
                      {errors.email && <span className={ERROR}>{errors.email.message}</span>}
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className={FIELD_LABEL}>Phone</span>
                      <input className={FIELD} placeholder="+66812345678" {...register("phone")} />
                      {errors.phone && <span className={ERROR}>{errors.phone.message}</span>}
                    </div>
                  </div>

                  {isShipping && (
                    <>
                      <div className="flex flex-col gap-2">
                        <span className={FIELD_LABEL}>Street address</span>
                        <input
                          className={FIELD}
                          placeholder="128 Sathorn Soi 12"
                          {...register("address")}
                        />
                        {errors.address && <span className={ERROR}>{errors.address.message}</span>}
                      </div>

                      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {(
                          [
                            ["city", "City", "Bangkok"],
                            ["state", "State", "Sathorn"],
                            ["zipCode", "Postcode", "10120"],
                            ["country", "Country", "Thailand"],
                          ] as const
                        ).map(([name, label, placeholder]) => (
                          <div className="flex flex-col gap-2" key={name}>
                            <span className={FIELD_LABEL}>{label}</span>
                            <input
                              className={FIELD}
                              placeholder={placeholder}
                              {...register(name)}
                            />
                            {errors[name] && <span className={ERROR}>{errors[name]?.message}</span>}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </section>
            </form>

            {/*
             * Must stay outside the details form: CheckoutForm renders its own
             * <form>, and browsers stop a nested form's submit event at the
             * outer form. React listens for submit at the root, so Pay's
             * onSubmit never ran — the browser did a native GET to /checkout?
             * instead, reloading the page mid-checkout.
             */}
            <section className={CARD}>
              <h2 className={CARD_HEAD}>
                {/* Card 2 now always renders, so payment is always step 3. */}
                <span className={STEP_DOT}>3</span>
                Payment
                <span className="ml-auto flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-lime-dark" strokeWidth={2.1} />
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-dark">
                    Held in escrow
                  </span>
                </span>
              </h2>
              <div className="px-[22px] py-5">
                {readyToPay && clientSecret ? (
                  <Elements options={{ clientSecret }} stripe={stripePromise}>
                    <CheckoutForm
                      formId={PAYMENT_FORM}
                      onError={setError}
                      onPendingChange={setPaying}
                      onSuccess={handlePaymentSuccess}
                      transactionId={transactionId!}
                    />
                  </Elements>
                ) : (
                  <p className="m-0 text-[13.5px] leading-[1.5] text-ink-muted">
                    Payment opens once your order is created — the item is reserved at that point,
                    and the money is held until you confirm the handover.
                  </p>
                )}
              </div>
            </section>
          </div>

          <OrderSummaryRail
            fulfilment={fulfilment}
            items={items}
            primaryFormId={readyToPay ? PAYMENT_FORM : DETAILS_FORM}
            primaryLabel={readyToPay ? `Pay ${formatMoney(subtotal)}` : "Continue to payment"}
            primaryPending={creating || paying}
          />
        </div>
      </div>
    </div>
  );
}
