"use client"

import RenderPagination from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate } from "@/lib/utils"
import { useGetAllTransactions } from "@/services/queries/usePurchasesQuery"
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

export default function AdminTransactionsPage() {
    const [currentPage, setCurrentPage] = useState(1)
    const [statusFilter, setStatusFilter] = useState<string>("all")
    const [searchQuery, setSearchQuery] = useState("")
    const limit = 20

    const { data: transactions, isLoading, error } = useGetAllTransactions({
        page: currentPage,
        limit,
        status: statusFilter === "all" ? undefined : statusFilter,
    })

    // Filter by search query (client-side)
    const filteredTransactions = transactions?.data?.filter((transaction) =>
        transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.buyer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.buyer.email.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []

    const totalPages = transactions ? Math.ceil(transactions.total / limit) : 1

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
                    <p>Loading all transactions...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
                <p className="text-muted-foreground">Failed to load transactions. Please try again later.</p>
                <Button onClick={() => window.location.reload()} className="mt-4">
                    Try Again
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-2xl font-semibold">All Transactions</h2>
                <div className="text-sm text-muted-foreground">
                    Total: {transactions?.total || 0} transaction{transactions?.total !== 1 ? 's' : ''}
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
                            placeholder="Search by ID, Buyer Name or Email..."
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
                            <TableHead>Transaction ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Buyer</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No transactions found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">#{transaction.id.slice(0, 8)}</TableCell>
                                    <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{transaction.buyer.name}</span>
                                            <span className="text-xs text-muted-foreground">{transaction.buyer.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-semibold">${transaction.totalAmount.toFixed(2)}</TableCell>
                                    <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/dashboard/purchases/${transaction.id}`}>
                                                View Details
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {filteredTransactions.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            No transactions found matching your filters.
                        </CardContent>
                    </Card>
                ) : (
                    filteredTransactions.map((transaction) => (
                        <Card key={transaction.id}>
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">ID: #{transaction.id.slice(0, 8)}</p>
                                        <p className="font-medium">{transaction.buyer.name}</p>
                                    </div>
                                    {getStatusBadge(transaction.status)}
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Date</p>
                                        <p className="font-medium">{formatDate(transaction.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Amount</p>
                                        <p className="font-medium">${transaction.totalAmount.toFixed(2)}</p>
                                    </div>
                                </div>

                                <div className="pt-2 border-t">
                                    <Button variant="outline" size="sm" className="w-full" asChild>
                                        <Link href={`/dashboard/purchases/${transaction.id}`}>
                                            View Details
                                        </Link>
                                    </Button>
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
