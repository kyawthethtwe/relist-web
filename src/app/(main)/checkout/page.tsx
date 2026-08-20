"use client";

import CheckoutForm from "@/components/checkout/CheckoutForm";
import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { checkoutFormSchema, type CheckoutFormData } from "@/lib/schema";
import { useCreatePaymentIntent, useCreateTransaction } from "@/services/queries/paymentQueries";
import { useCartStore } from "@/services/stores/cart";
import { zodResolver } from "@hookform/resolvers/zod";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

type CheckoutStep = "shipping" | "payment";

export default function Checkout() {
  return <CheckoutPage />;
}

function CheckoutPage() {
  const [step, setStep] = useState<CheckoutStep>("shipping");
  const [error, setError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const {
    items: cartItems,
    instantBuyItem,
    getTotal: getCartTotal,
    clearCart,
    setInstantBuyItem,
  } = useCartStore();
  const router = useRouter();

  const items = instantBuyItem ? [instantBuyItem] : cartItems;
  const getTotal = () =>
    instantBuyItem ? instantBuyItem.price * instantBuyItem.quantity : getCartTotal();

  const createTransactionMutation = useCreateTransaction();
  const createPaymentIntentMutation = useCreatePaymentIntent();

  const form = useForm<CheckoutFormData>({
    defaultValues: {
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

  const onSubmitShipping = async (data: CheckoutFormData) => {
    try {
      setError(null);

      const transaction = await createTransactionMutation.mutateAsync({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingInfo: {
          recipientName: `${data.firstName} ${data.lastName}`,
          phone: data.phone,
          address: `${data.address}, ${data.city}, ${data.state} ${data.zipCode}, ${data.country}`,
          notes: data.email,
        },
      });

      const paymentData = await createPaymentIntentMutation.mutateAsync({
        transactionId: transaction.id,
      });

      setTransactionId(transaction.id);
      setClientSecret(paymentData.clientSecret);
      setStep("payment");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to process order";
      setError(errorMessage);
      console.error("Transaction creation failed:", err);
    }
  };

  const handlePaymentSuccess = () => {
    if (instantBuyItem) {
      setInstantBuyItem(null);
    } else {
      clearCart();
    }
    router.push(`/order-confirmation/${transactionId}`);
  };

  const handlePaymentError = (errorMsg: string) => {
    setError(errorMsg);
  };

  const isProcessing = createTransactionMutation.isPending || createPaymentIntentMutation.isPending;

  if (items.length === 0) {
    return (
      <MainPadding className="pb-16">
        <PageIntro
          description="Add products to your cart before starting checkout."
          kicker="Checkout"
          title="No items to checkout"
        />
        <section className="page-card p-8 text-center">
          <p className="text-sm leading-relaxed text-ink-soft md:text-base">
            Your checkout session is empty. Browse products and add at least one item to continue.
          </p>
          <Button className="mt-6 h-11 rounded-xl px-6" onClick={() => router.push("/products")}>
            Continue shopping
          </Button>
        </section>
      </MainPadding>
    );
  }

  return (
    <MainPadding className="pb-16">
      <PageIntro
        description="Complete your shipping details and secure payment."
        kicker="Checkout"
        title="Secure checkout"
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.85fr]">
        <section className="page-card p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3 md:mb-7">
            <div
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                step === "shipping" ? "bg-lime text-ink" : "bg-ink text-paper"
              }`}
            >
              {step === "payment" ? <Check className="h-4 w-4" /> : "1"}
            </div>
            <p
              className={`text-sm font-semibold md:text-base ${
                step === "shipping" ? "text-ink" : "text-emerald-700"
              }`}
            >
              Shipping details
            </p>
            <div className="h-px flex-1 bg-line" />
            <div
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                step === "payment" ? "bg-lime text-ink" : "bg-line text-ink-soft"
              }`}
            >
              2
            </div>
            <p
              className={`text-sm font-semibold md:text-base ${
                step === "payment" ? "text-ink" : "text-ink-soft"
              }`}
            >
              Payment
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
              <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {step === "shipping" && (
            <Form {...form}>
              <form className="space-y-5" onSubmit={form.handleSubmit(onSubmitShipping)}>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">
                          First name
                        </FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">
                          Last name
                        </FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-ink-soft">Email</FormLabel>
                      <FormControl>
                        <Input className="h-11 rounded-xl border-line" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-ink-soft">Phone</FormLabel>
                      <FormControl>
                        <Input className="h-11 rounded-xl border-line" type="tel" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-ink-soft">
                        Street address
                      </FormLabel>
                      <FormControl>
                        <Input className="h-11 rounded-xl border-line" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">City</FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">State</FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">
                          ZIP code
                        </FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-ink-soft">Country</FormLabel>
                        <FormControl>
                          <Input className="h-11 rounded-xl border-line" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  className="mt-2 h-11 w-full rounded-xl"
                  disabled={isProcessing}
                  type="submit"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating order...
                    </>
                  ) : (
                    "Continue to payment"
                  )}
                </Button>
              </form>
            </Form>
          )}

          {step === "payment" && clientSecret && (
            <div>
              <Button
                className="mb-5 h-10 rounded-xl border-line bg-white px-4 text-ink-soft hover:bg-accent"
                onClick={() => setStep("shipping")}
                variant="outline"
              >
                Back to shipping
              </Button>
              <Elements options={{ clientSecret }} stripe={stripePromise}>
                <CheckoutForm
                  onError={handlePaymentError}
                  onSuccess={handlePaymentSuccess}
                  transactionId={transactionId!}
                />
              </Elements>
            </div>
          )}
        </section>

        <aside className="page-card h-fit p-5 md:p-6 lg:sticky lg:top-6">
          <p className="page-kicker mb-2">Order Summary</p>
          <h2 className="text-xl font-black tracking-tight text-ink">Review Items</h2>
          <div className="mt-5 space-y-4">
            {items.map((item) => (
              <article className="flex gap-3" key={item.id}>
                <Image
                  alt={item.title}
                  className="h-16 w-16 rounded-xl object-cover"
                  height={64}
                  src={item.image || "/placeholder.jpg"}
                  width={64}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-xs text-ink-soft">Qty {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-ink">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 space-y-3 border-t border-line pt-4 text-sm text-ink-soft">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>Calculated at payment</span>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
              <span>Total</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </MainPadding>
  );
}
