import { formatPrice } from "@/lib/money";
import { MapPin, Truck } from "lucide-react";
import ListingSection from "./ListingSection";
import type { ListingMock } from "./listing-mock";

/**
 * TODO: MOCK — `revibe-core` has no delivery model at all: no shipping rates,
 * no pickup points, no distance from the buyer. Both cards are stubs; only the
 * pickup location is real (`Product.location`). Wire these to a delivery/
 * shipping endpoint before the prices are shown to a real buyer.
 */
const DeliveryOptions = ({ location, mock }: { location?: string | null; mock: ListingMock }) => (
  <ListingSection title="Getting it to you">
    <div className="grid gap-3.5 sm:grid-cols-2">
      <div className="flex flex-col gap-3.5 rounded-[16px] border border-line bg-white px-6 py-[22px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-[11px]">
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-wash">
              <Truck className="h-[19px] w-[19px] text-ink" strokeWidth={1.8} />
            </span>
            <span className="text-[16.5px] font-extrabold tracking-[-0.02em]">Shipping</span>
          </div>
          <span className="text-[15px] font-extrabold">{formatPrice(mock.shipping.price)}</span>
        </div>
        <p className="m-0 text-[14.5px] leading-[1.5] text-ink-muted">{mock.shipping.blurb}</p>
      </div>

      <div className="flex flex-col gap-3.5 rounded-[16px] border border-line bg-white px-6 py-[22px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-[11px]">
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-wash">
              <MapPin className="h-[19px] w-[19px] text-ink" strokeWidth={1.8} />
            </span>
            <span className="text-[16.5px] font-extrabold tracking-[-0.02em]">Local pickup</span>
          </div>
          <span className="text-[15px] font-extrabold text-lime-dark">Free</span>
        </div>
        <p className="m-0 text-[14.5px] leading-[1.5] text-ink-muted">
          {location ? `${location} — ${mock.pickup.distance}. ` : "Location shared at checkout. "}
          {mock.pickup.blurb}
        </p>
      </div>
    </div>
  </ListingSection>
);

export default DeliveryOptions;
