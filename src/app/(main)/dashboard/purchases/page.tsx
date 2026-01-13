"use client"

import RenderPagination from "@/components/pagination"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate } from "@/lib/utils"
import { useCancelTransaction, useGetPurchases } from "@/services/queries/usePurchasesQuery"
import { Download, Filter, RotateCcw, Search, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
// import { toast } from "sonner"

// Helper function to get status badge styling
const getStatusBadge = (status: string) => {
  const statusConfig = {
    completed: { bg: "bg-green-500", text: "text-white" },
    pending: { bg: "bg-yellow-500", text: "text-white" },
    cancelled: { bg: "bg-red-500", text: "text-white" },
    paid: { bg: "bg-blue-500", text: "text-white" },
    shipping: { bg: "bg-purple-500", text: "text-white" },
    refunded: { bg: "bg-gray-500", text: "text-white" },
    expired: { bg: "bg-orange-500", text: "text-white" },
  }

  const config = statusConfig[status as keyof typeof statusConfig] || { bg: "bg-gray-500", text: "text-white" }

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

export default function Page() {
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const limit = 10

  const { data: purchases, isLoading, error, refetch } = useGetPurchases({
    page: currentPage,
    limit,
    status: statusFilter === "all" ? undefined : statusFilter,
  })

  // Filter by search query (client-side)
  const filteredPurchases = purchases?.data?.filter((purchase) =>
    purchase.id.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const totalPages = purchases ? Math.ceil(purchases.total / limit) : 1

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleClearFilters = () => {
    setStatusFilter("all")
    setSearchQuery("")
    setCurrentPage(1)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
        <p className="text-muted-foreground">Failed to load purchases. Please try again later.</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Try Again
        </Button>
      </div>
    )
  }

  if (!purchases?.data?.length && statusFilter === "all" && !searchQuery) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">No Purchases Yet</h2>
        <p className="text-muted-foreground">You haven&apos;t made any purchases yet.</p>
        <Link href='/products' className="mt-6 inline-block text-primary hover:underline">Shop Now</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-semibold">My Purchases</h2>
        <div className="text-sm text-muted-foreground">
          Total: {purchases?.total || 0} purchase{purchases?.total !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-lg border space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by Order ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="shipping">Shipping</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>

          {/* Clear Filters Button */}
          <Button
            variant="outline"
            onClick={handleClearFilters}
            className="w-full md:w-auto"
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Purchase ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPurchases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No purchases found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredPurchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-medium">#{purchase.id.slice(0, 8)}</TableCell>
                  <TableCell>{formatDate(purchase.createdAt)}</TableCell>
                  <TableCell>{purchase.items?.length || 0} item(s)</TableCell>
                  <TableCell className="font-semibold">${purchase.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>{getStatusBadge(purchase.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/purchases/${purchase.id}`}>
                          View Details
                        </Link>
                      </Button>
                      {purchase.status === "pending" && (
                        <CancelOrderButton transactionId={purchase.id} onCancelSuccess={() => refetch()} />
                      )}
                      {(purchase.status === "completed" || purchase.status === "paid") && (
                        <>
                          <Button variant="ghost" size="sm" title="Reorder">
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Download Invoice">
                            <Download className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredPurchases.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No purchases found matching your filters.
            </CardContent>
          </Card>
        ) : (
          filteredPurchases.map((purchase) => (
            <Card key={purchase.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Order ID</p>
                    <p className="font-medium">#{purchase.id.slice(0, 8)}</p>
                  </div>
                  {getStatusBadge(purchase.status)}
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="font-medium">{formatDate(purchase.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Items</p>
                    <p className="font-medium">{purchase.items?.length || 0} item(s)</p>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">Total Amount</span>
                    <span className="text-lg font-bold">${purchase.totalAmount.toFixed(2)}</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <Link href={`/dashboard/purchases/${purchase.id}`}>
                        View Details
                      </Link>
                    </Button>
                    <div className="flex gap-2">
                      {purchase.status === "pending" && (
                        <div className="flex-1">
                          <CancelOrderButton transactionId={purchase.id} onCancelSuccess={() => refetch()} fullWidth />
                        </div>
                      )}
                      {(purchase.status === "completed" || purchase.status === "paid") && (
                        <>
                          <Button variant="outline" size="sm" className="flex-1">
                            <RotateCcw className="h-4 w-4 mr-1" />
                            Reorder
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Download className="h-4 w-4 mr-1" />
                            Invoice
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-6">
          <RenderPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            nextPage={handleNextPage}
            prevPage={handlePrevPage}
          />
        </div>
      )}
    </div>
  )
}

function CancelOrderButton({ transactionId, onCancelSuccess, fullWidth = false }: { transactionId: string, onCancelSuccess: () => void, fullWidth?: boolean }) {
  const [open, setOpen] = useState(false)
  const cancelMutation = useCancelTransaction()

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync({ transactionId, reason: "Buyer cancelled" })
      setOpen(false)
      onCancelSuccess()
    } catch (error) {
      // Error is handled by the mutation hook (toast)
      console.error("Failed to cancel order:", error)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant={fullWidth ? "outline" : "ghost"}
          size="sm"
          className={`${fullWidth ? "w-full text-red-600 border-red-200 hover:bg-red-50" : "text-red-600 hover:text-red-700 hover:bg-red-50"}`}
        >
          <X className={`h-4 w-4 ${fullWidth ? "mr-1" : ""}`} />
          {fullWidth && "Cancel"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel Order?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to cancel this order? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>No, Keep Order</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              handleCancel()
            }}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending ? "Cancelling..." : "Yes, Cancel Order"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

