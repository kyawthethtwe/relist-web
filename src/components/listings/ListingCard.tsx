import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import { ProductStatus } from "@/types/IProduct";
import Image from "next/image";
import type React from "react";

interface ListingProps {
  listing: {
    id: string;
    title: string;
    price: number;
    image?: string;
    status: ProductStatus;
  };
  actions?: React.ReactNode;
}

const statusLabel: Record<ProductStatus, string> = {
  active: "Active",
  sold: "Sold",
  hidden: "Hidden",
  pending_review: "Pending review",
  reserved: "Reserved",
  expired: "Expired",
};

const statusClass: Record<ProductStatus, string> = {
  active: "bg-emerald-100 text-emerald-700",
  sold: "bg-line text-ink-soft",
  hidden: "bg-amber-100 text-amber-700",
  pending_review: "bg-sky-100 text-sky-700",
  reserved: "bg-violet-100 text-violet-700",
  expired: "bg-rose-100 text-rose-700",
};

export default function ListingCard({ listing, actions }: ListingProps) {
  return (
    <Card className="overflow-hidden rounded-2xl border-line shadow-sm">
      <CardContent className="p-0">
        <div className="relative aspect-square overflow-hidden bg-accent">
          <Image
            alt={listing.title}
            className="object-cover transition-transform duration-300 hover:scale-105"
            fill
            src={listing.image || "/placeholder.jpg"}
          />
          <div className="absolute left-3 top-3">
            <Badge className={`border-0 ${statusClass[listing.status]}`}>
              {statusLabel[listing.status]}
            </Badge>
          </div>
        </div>
      </CardContent>
      <CardContent className="space-y-1 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-ink md:text-base">
          {listing.title}
        </h3>
        <p className="text-lg font-black text-sky-700">{formatMoney(listing.price)}</p>
      </CardContent>
      {actions && <CardFooter className="p-4 pt-0">{actions}</CardFooter>}
    </Card>
  );
}
