"use client";

import MainPadding from "@/components/theme/MainPadding";
import PageIntro from "@/components/theme/PageIntro";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/services/stores/cart";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();
  const router = useRouter();

  const handleQuantityChange = (id: string, quantity: number, maxQuantity?: number) => {
    if (quantity === 0) {
      removeItem(id);
      toast.info("Product removed from cart");
      return;
    }

    const normalizedQuantity = Math.max(Math.floor(quantity), 1);
    const safeQuantity = maxQuantity
      ? Math.min(normalizedQuantity, maxQuantity)
      : normalizedQuantity;
    updateQuantity(id, safeQuantity);
  };

  if (items.length === 0) {
    return (
      <MainPadding className="pb-16">
        <PageIntro
          description="Add products to your cart before checkout."
          kicker="Cart"
          title="Your cart is empty"
        />
        <section className="page-card p-8 text-center">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
            <ShoppingBag className="h-7 w-7 text-slate-600" />
          </div>
          <p className="text-sm leading-relaxed text-slate-600 md:text-base">
            Browse products and add your favorites. Your selected items will appear here.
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
        description="Review quantities and proceed when you are ready."
        kicker="Cart"
        title={`Shopping Cart (${items.length} item${items.length > 1 ? "s" : ""})`}
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
        <section className="page-card p-4 md:p-6">
          <AnimatePresence>
            {items.map((item) => {
              const maxQuantity =
                typeof item.stock === "number" && item.stock > 0
                  ? Math.floor(item.stock)
                  : undefined;
              const isOutOfStock = (item.stock ?? 0) <= 0;
              const reachedLimit = maxQuantity ? item.quantity >= maxQuantity : false;

              return (
                <motion.article
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-[72px_1fr] gap-4 border-b border-slate-200 py-4 last:border-b-0 md:grid-cols-[96px_1fr_auto]"
                  exit={{ opacity: 0, y: -8 }}
                  initial={{ opacity: 0, y: 8 }}
                  key={item.id}
                  layout
                >
                  <Image
                    alt={item.title}
                    className="h-[72px] w-[72px] rounded-xl object-cover md:h-24 md:w-24"
                    height={96}
                    src={item.image || "/placeholder.jpg"}
                    width={96}
                  />

                  <div>
                    <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 md:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-sky-700 md:text-base">
                      ${item.price.toFixed(2)}
                    </p>

                    <div className="mt-3 inline-flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white">
                      <button
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          handleQuantityChange(item.id, Math.max(0, item.quantity - 1), maxQuantity)
                        }
                        type="button"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="inline-flex min-w-10 justify-center text-sm font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        aria-label={`Increase quantity of ${item.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
                        disabled={isOutOfStock || reachedLimit}
                        onClick={() =>
                          handleQuantityChange(item.id, item.quantity + 1, maxQuantity)
                        }
                        type="button"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-end justify-between md:col-span-1 md:flex-col md:items-end">
                    <p className="text-sm font-semibold text-slate-900 md:text-base">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <Button
                      aria-label={`Remove ${item.title} from cart`}
                      className="h-9 rounded-lg border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100"
                      onClick={() => {
                        removeItem(item.id);
                        toast.info("Product removed from cart");
                      }}
                      type="button"
                      variant="outline"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </section>

        <aside className="page-card h-fit p-6 lg:sticky lg:top-6">
          <p className="page-kicker mb-2">Order Summary</p>
          <h2 className="text-xl font-black tracking-tight text-slate-900">Total</h2>

          <div className="mt-5 space-y-3 text-sm text-slate-700">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
          </div>

          <Button
            className="mt-6 h-11 w-full rounded-xl"
            disabled={items.length === 0}
            onClick={() => router.push("/checkout")}
          >
            Proceed to checkout
          </Button>
          <Button
            className="mt-3 h-11 w-full rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            onClick={() => router.push("/products")}
            variant="outline"
          >
            Continue shopping
          </Button>
        </aside>
      </div>
    </MainPadding>
  );
}
