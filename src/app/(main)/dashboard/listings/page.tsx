"use client";

import ListingCard from "@/components/listings/ListingCard";
import { Button } from "@/components/ui/button";
import { useDeleteProduct, useGetUserProducts } from "@/services/queries/productQueries";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ListingsPage() {
  const router = useRouter();
  const { data, isLoading, error } = useGetUserProducts();
  const { mutateAsync: deleteProductMutate } = useDeleteProduct();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading your listings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load listings</h2>
        <p className="mt-2 text-sm text-red-600">Please refresh and try again.</p>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="page-kicker mb-1">Listings</p>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">Your products</h2>
          </div>
          <Button
            className="h-10 rounded-xl"
            onClick={() => router.push("/dashboard/listings/create")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create listing
          </Button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 text-center">
          <h3 className="text-lg font-bold text-slate-900">No listings yet</h3>
          <p className="mt-2 text-sm text-slate-600">
            Add your first product to start selling on ReVibe.
          </p>
          <Button
            className="mt-5 h-10 rounded-xl"
            onClick={() => router.push("/dashboard/listings/create")}
          >
            Create your first listing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="page-kicker mb-1">Listings</p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">
            Your products ({data.length})
          </h2>
        </div>
        <Button
          className="h-10 rounded-xl"
          onClick={() => router.push("/dashboard/listings/create")}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create listing
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.map((listing) => (
          <ListingCard
            actions={
              <div className="flex w-full gap-2">
                <Button
                  className="h-9 flex-1 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  onClick={() => router.push(`/dashboard/listings/${listing.id}/edit`)}
                  size="sm"
                  variant="outline"
                >
                  Edit
                </Button>
                <Button
                  className="h-9 flex-1 rounded-lg"
                  onClick={() => {
                    deleteProductMutate(listing.id);
                  }}
                  size="sm"
                  variant="destructive"
                >
                  Delete
                </Button>
              </div>
            }
            key={listing.id}
            listing={{
              id: listing.id,
              image: listing.images?.[0]?.url || "/placeholder.jpg",
              price: listing.price,
              status: listing.status,
              title: listing.title,
            }}
          />
        ))}
      </div>
    </div>
  );
}
