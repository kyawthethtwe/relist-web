'use client'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGetProducts } from "@/services/queries/productQueries"
import { useSearchParams } from "next/navigation"
import React, { useState } from "react"
import RenderPagination from "../pagination"
import { Loading } from "../theme/Loading"
import ProductCard from "./product-card"

interface ProductListingsProps {
  searchQuery?: string;
  categoryFilter?: string;
}

const ProductListings: React.FC<ProductListingsProps> = ({ searchQuery, categoryFilter }) => {
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortBy') || "featured");

  const params = {
    page: currentPage,
    limit: 12,
    search: searchQuery,
    categoryId: categoryFilter,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    sortBy: sortOrder === 'featured' ? 'viewCount' : (sortOrder === 'newest' ? 'createdAt' : 'price'),
    sortOrder: (sortOrder.includes('high-low') ? 'DESC' : 'ASC') as 'ASC' | 'DESC',
  };

  const { data, isLoading, isError } = useGetProducts(params);

  const { products: paginatedProducts, total, totalPages } = data || {};
  console.log("paginatedProducts ==> ", paginatedProducts)

  if (isLoading) {
    return <Loading />
  }

  if (isError) {
    return <div className="flex flex-grow justify-center items-center text-center text-4xl text-primary ">
      Something went wrong! Please try again!
    </div>
  }

  if (!paginatedProducts || paginatedProducts.length === 0) {
    return <div className="flex-1 flex flex-col items-center justify-center py-16">
      <h3 className="text-xl font-semibold mb-2">No products found</h3>
      <p className="text-gray-500">Try adjusting your search or filter criteria</p>
    </div>
  }

  return (
    <div className="flex-1">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-500">
          Showing {paginatedProducts.length} of {total} products
        </p>
        <Select
          defaultValue={sortOrder}
          onValueChange={setSortOrder}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured</SelectItem>
            <SelectItem value="price-low-high">Price: Low to High</SelectItem>
            <SelectItem value="price-high-low">Price: High to Low</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-1 sm:gap-2 md:gap-5 w-full">
        {paginatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {totalPages && totalPages > 1 && (
        <RenderPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
          nextPage={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          prevPage={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          className="my-16"
        />
      )}
    </div>
  )
}

export default ProductListings
