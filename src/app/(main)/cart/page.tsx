"use client";

import CheckoutSteps from "@/components/cart/CheckoutSteps";
import OrderSummaryRail from "@/components/cart/OrderSummaryRail";
import { groupBySeller, summarise } from "@/components/cart/cart-groups";
import { formatMoney } from "@/lib/money";
import { conditionDotClass, conditionLabel } from "@/lib/product-search-state";
import { cn, initialsOf } from "@/lib/utils";
import { useSetFavorite } from "@/services/queries/productQueries";
import { useCartStore } from "@/services/stores/cart";
import { useUserStore } from "@/services/stores/user";
import type { ProductCondition } from "@/types/IProduct";
import { ArrowLeft, Clock, Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const setInstantBuyItem = useCartStore((state) => state.setInstantBuyItem);
  // Silent: saveForLater says "moved to your wishlist" itself, once it has
  const {
    mutateAsync: setFavorite,
    isPending: saving,
    variables: savingVars,
  } = useSetFavorite({ silent: true });
  const userId = useUserStore((state) => state.user?.id);

  // Checkout refuses a seller's own listing, and one can already be in the cart:
  // added before signing in, or before the cards hid Add for owners.
  useEffect(() => {
    const own = items.filter((item) => !!userId && item.sellerId === userId);
    if (!own.length) return;
    own.forEach((item) => removeItem(item.id));
    // The id keeps Strict Mode's second effect run from showing it twice
    toast.info("Your own listings can't be bought, so we took them out of your cart", {
      id: "own-listings-removed",
    });
  }, [items, userId, removeItem]);

  const groups = useMemo(() => groupBySeller(items), [items]);
  const { itemCount, sellerCount } = summarise(items);

  // The design's urgency banner counts live viewers, which nothing tracks. What
  // is true and worth saying is how much of the basket is one-of-a-kind.
  const oneOfAKind = items.filter((item) => (item.stock ?? 1) <= 1).length;

  const saveForLater = async (id: string, title: string) => {
    // No saved-for-later list exists, but the wishlist is exactly this intent.
    // Always a save (never the old toggle, which unsaved an item that was
    // already on the wishlist), and the line leaves the cart only once the
    // save succeeded, so a failure can't lose the item from both places.
    // mutateAsync rather than mutate's per-call onSuccess, which fires only
    // for the latest call: two quick clicks would leave the first line behind.
    try {
      await setFavorite({ productId: id, favorite: true });
    } catch {
      return; // useSetFavorite already showed the error
    }
    removeItem(id);
    toast.success(`${title} moved to your wishlist`);
  };

  if (items.length === 0) {
    return (
      <div className="bg-paper">
        <div className="shell-wide pb-[90px]">
          <CheckoutSteps current="cart" />
          <div className="mt-[26px] rounded-[16px] border border-line bg-white p-12 text-center">
            <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[16px] bg-wash">
              <ShoppingBag className="h-7 w-7 text-ink-muted" strokeWidth={1.8} />
            </span>
            <h1 className="m-0 text-[26px] font-black tracking-[-0.035em]">Your cart is empty</h1>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-muted">
              Second-hand things move fast. Find something before someone nearby does.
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
        <CheckoutSteps current="cart" />

        <div className="grid items-start gap-8 pb-[90px] pt-[26px] lg:grid-cols-[minmax(0,1fr)_392px]">
          <div className="flex flex-col gap-[22px]">
            <div className="flex flex-wrap items-baseline gap-3.5">
              <h1 className="m-0 text-[28px] font-black leading-none tracking-[-0.045em] md:text-[36px]">
                Your cart
              </h1>
              <span className="font-mono text-[12.5px] text-ink-meta">
                {itemCount} item{itemCount === 1 ? "" : "s"} from {sellerCount} seller
                {sellerCount === 1 ? "" : "s"}
              </span>
            </div>

            {oneOfAKind > 0 && (
              <div className="flex items-center gap-3 rounded-[13px] bg-ink px-[18px] py-3.5">
                <Clock className="h-[17px] w-[17px] flex-none text-lime" strokeWidth={2.1} />
                <span className="flex-1 text-[13.5px] leading-[1.45] text-[hsl(var(--relist-line-strong))]">
                  Second-hand items are one of a kind.{" "}
                  <strong className="font-bold text-paper">
                    {oneOfAKind} item{oneOfAKind === 1 ? "" : "s"}
                  </strong>{" "}
                  in your cart {oneOfAKind === 1 ? "has" : "have"} only one available.
                </span>
              </div>
            )}

            {groups.map((group) => (
              <div
                className="overflow-hidden rounded-[16px] border border-line bg-white"
                key={group.key}
              >
                <div className="flex items-center gap-[11px] border-b border-line-soft px-5 py-[15px]">
                  <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full bg-lime text-[11px] font-extrabold text-ink">
                    {initialsOf(group.sellerName)}
                  </span>
                  <span className="text-[15px] font-extrabold tracking-[-0.02em]">
                    {group.sellerName}
                  </span>
                  <span className="ml-auto font-mono text-[11px] text-ink-meta">
                    {group.items.length} item{group.items.length === 1 ? "" : "s"}
                  </span>
                </div>

                {group.items.map((item) => {
                  const condition = conditionLabel(item.condition as ProductCondition);
                  const maxQuantity =
                    typeof item.stock === "number" && item.stock > 0 ? item.stock : undefined;
                  const single = (item.stock ?? 1) <= 1;

                  return (
                    <div
                      className="flex flex-col gap-4 border-b border-line-soft px-5 py-[18px] last:border-b-0 sm:flex-row sm:items-start sm:gap-4"
                      key={item.id}
                    >
                      <Link
                        className="relative h-[88px] w-[88px] flex-none overflow-hidden rounded-[12px] bg-mist"
                        href={`/products/${item.id}`}
                      >
                        <Image
                          alt={item.title}
                          className="object-cover"
                          fill
                          sizes="88px"
                          src={item.image || "/placeholder.jpg"}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {condition && (
                            <span className="flex items-center gap-[5px] rounded-full bg-wash px-[9px] py-1">
                              <span
                                className={cn(
                                  "h-[5px] w-[5px] rounded-full",
                                  conditionDotClass(item.condition as ProductCondition)
                                )}
                              />
                              <span className="text-[11px] font-bold">{condition}</span>
                            </span>
                          )}
                          {single && (
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-faint">
                              1 of 1 · no restock
                            </span>
                          )}
                        </div>

                        <Link
                          className="text-[16.5px] font-bold leading-[1.3] tracking-[-0.02em] hover:text-lime-dark"
                          href={`/products/${item.id}`}
                        >
                          {item.title}
                        </Link>

                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            className="text-[13px] font-bold text-lime-dark hover:underline disabled:opacity-50"
                            disabled={saving && savingVars?.productId === item.id}
                            onClick={() => void saveForLater(item.id, item.title)}
                            type="button"
                          >
                            Save for later
                          </button>
                          <button
                            className="text-[13px] font-semibold text-ink-faint hover:text-ink"
                            onClick={() => {
                              removeItem(item.id);
                              toast.info("Removed from cart");
                            }}
                            type="button"
                          >
                            Remove
                          </button>

                          {/* The design assumes one-of-a-kind lines; the store
                              supports quantities, so the stepper appears only
                              when there is genuinely a choice. */}
                          {!single && (
                            <div className="inline-flex items-center overflow-hidden rounded-full border border-line">
                              <button
                                aria-label={`Decrease quantity of ${item.title}`}
                                className="flex h-8 w-8 items-center justify-center text-ink-muted transition-colors hover:bg-wash disabled:opacity-40"
                                disabled={item.quantity <= 1}
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                type="button"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-[13px]">
                                {item.quantity}
                              </span>
                              <button
                                aria-label={`Increase quantity of ${item.title}`}
                                className="flex h-8 w-8 items-center justify-center text-ink-muted transition-colors hover:bg-wash disabled:opacity-40"
                                disabled={maxQuantity ? item.quantity >= maxQuantity : false}
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                type="button"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-none flex-row items-baseline gap-2 sm:flex-col sm:items-end sm:gap-1">
                        <span className="text-[21px] font-extrabold tracking-[-0.03em]">
                          {formatMoney(item.price * item.quantity)}
                        </span>
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="text-[12.5px] text-ink-faint line-through">
                            {formatMoney(item.originalPrice * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between gap-3 bg-rowwash px-5 py-3.5">
                  <span className="text-[13.5px] text-ink-muted">
                    From {group.sellerName} · Relist Delivery
                  </span>
                  {/* Delivery is simulated and free; nothing is added to the order */}
                  <span className="text-[14px] font-bold text-lime-dark">Free</span>
                </div>
              </div>
            ))}

            <Link
              className="flex items-center gap-2 text-[14.5px] font-bold hover:text-lime-dark"
              href="/products"
            >
              <ArrowLeft className="h-[15px] w-[15px]" strokeWidth={2.4} />
              Keep browsing
            </Link>
          </div>

          <OrderSummaryRail
            items={items}
            onPrimary={() => {
              // Checkout pays for a "Buy now" item ahead of the cart, and that
              // item is persisted until it is paid for — so an abandoned Buy now
              // would otherwise replace this basket at checkout.
              setInstantBuyItem(null);
              router.push("/checkout");
            }}
            primaryLabel="Continue to checkout"
          />
        </div>
      </div>
    </div>
  );
}
