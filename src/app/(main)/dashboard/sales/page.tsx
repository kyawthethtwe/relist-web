"use client"

import RenderPagination from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate } from "@/lib/utils"
import { useGetMySales } from "@/services/queries/usePurchasesQuery"
import { useUserStore } from "@/services/stores/user"
import { Filter, Search } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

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

export default function SellerSalesPage() {
    const [currentPage, setCurrentPage] = useState(1)
    const [statusFilter, setStatusFilter] = useState<string>("all")
    const [searchQuery, setSearchQuery] = useState("")
    
    const { user } = useUserStore() // Get current user to filter items

    const limit = 10
    const { data: sales, isLoading, error } = useGetMySales({
        page: currentPage,
        limit,
        status: statusFilter === "all" ? undefined : statusFilter,
    })

    // Filter by search query (client-side for now as API might not support search)
    const filteredSales = sales?.data?.filter((sale) =>
        sale.id.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []

    const totalPages = sales ? Math.ceil(sales.total / limit) : 1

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
                    <p>Loading your sales...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
                <p className="text-muted-foreground">Failed to load sales. Please try again later.</p>
                <Button onClick={() => window.location.reload()} className="mt-4">
                    Try Again
                </Button>
            </div>
        )
    }

    if (!sales?.data?.length && statusFilter === "all" && !searchQuery) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-4">No Sales Yet</h2>
                <p className="text-muted-foreground">You haven&apos;t made any sales yet.</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-2xl font-semibold">My Sales</h2>
                <div className="text-sm text-muted-foreground">
                    Total: {sales?.total || 0} sale{sales?.total !== 1 ? 's' : ''}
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
                            <TableHead>Order ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Your Items</TableHead>
                            <TableHead>Your Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredSales.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No sales found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredSales.map((sale) => {
                                // Calculate metrics specific to this seller
                                const myItems = sale.items.filter(item => item.seller.id === user?.id)
                                const myTotal = myItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0)
                                const myItemsCount = myItems.reduce((acc, item) => acc + item.quantity, 0)
                                
                                return (
                                    <TableRow key={sale.id}>
                                        <TableCell className="font-medium">#{sale.id.slice(0, 8)}</TableCell>
                                        <TableCell>{formatDate(sale.createdAt)}</TableCell>
                                        <TableCell>{myItemsCount} item(s)</TableCell>
                                        <TableCell className="font-semibold">${myTotal.toFixed(2)}</TableCell>
                                        <TableCell>{getStatusBadge(sale.status)}</TableCell>
                                        <TableCell>
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/dashboard/sales/${sale.id}`}>
                                                    Manage Sale
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {filteredSales.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            No sales found matching your filters.
                        </CardContent>
                    </Card>
                ) : (
                    filteredSales.map((sale) => {
                         const myItems = sale.items.filter(item => item.seller.id === user?.id)
                         const myTotal = myItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0)
                         const myItemsCount = myItems.reduce((acc, item) => acc + item.quantity, 0)

                        return (
                            <Card key={sale.id}>
                                <CardContent className="p-4 space-y-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Order ID</p>
                                            <p className="font-medium">#{sale.id.slice(0, 8)}</p>
                                        </div>
                                        {getStatusBadge(sale.status)}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">Date</p>
                                            <p className="font-medium">{formatDate(sale.createdAt)}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Your Items</p>
                                            <p className="font-medium">{myItemsCount} item(s)</p>
                                        </div>
                                    </div>

                                    <div className="pt-2 border-t">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm text-muted-foreground">Your Total</span>
                                            <span className="text-lg font-bold">${myTotal.toFixed(2)}</span>
                                        </div>

                                        <Button variant="outline" size="sm" className="w-full" asChild>
                                            <Link href={`/dashboard/sales/${sale.id}`}>
                                                Manage Sale
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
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
