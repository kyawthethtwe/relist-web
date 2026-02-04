"use client"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import ListingCard from "@/components/listings/ListingCard"
// import { useGetListings } from "@/services/queries/listingQueries"
import { useGetUserProducts, useDeleteProduct } from "@/services/queries/productQueries"
export default function ListingsPage() {
  const router = useRouter()
  // const{ data, isLoading, error } = useGetListings()
  const{ data, isLoading, error } = useGetUserProducts()
  const { mutateAsync: deleteProductMutate } = useDeleteProduct()
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading your wishlist...</p>
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
        <p className="text-muted-foreground">Failed to load listings. Please try again later.</p>
      </div>
    )
  }
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">My Listings</h2>
        <Button onClick={() => router.push("/dashboard/listings/create")}>
          <Plus className="w-4 h-4 mr-2" />
          Create New Listing
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={{
              id: listing.id,
              title: listing.title,
              price: listing.price,
              image: listing.images?.[0]?.url || "/placeholder.jpg",
              status: listing.status,
            }}
            actions={
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push(`/dashboard/listings/${listing.id}/edit`)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    deleteProductMutate(listing.id)
                  }}
                >
                  Delete
                </Button>
              </div>
            }
          />
        ))}
      </div>
    </div>
  )
}

