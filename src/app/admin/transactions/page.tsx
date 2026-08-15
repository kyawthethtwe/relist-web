"use client";

import RenderPagination from "@/components/pagination";
import StatusBadge from "@/components/theme/StatusBadge";
import {
  fulfillmentStatusLabel,
  ORDER_FILTER_OPTIONS,
  orderFilterToParams,
} from "@/lib/order-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { useGetAllTransactions } from "@/services/queries/usePurchasesQuery";
import { Filter, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AdminTransactionsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const limit = 20;

  const {
    data: transactions,
    isLoading,
    error,
  } = useGetAllTransactions({
    page: currentPage,
    limit,
    ...orderFilterToParams(statusFilter),
  });

  const filteredTransactions =
    transactions?.data?.filter(
      (transaction) =>
        transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.buyer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.buyer.email.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const totalPages = transactions ? Math.ceil(transactions.total / limit) : 1;

  const handleClearFilters = () => {
    setStatusFilter("all");
    setSearchQuery("");
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-slate-600">Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load transactions</h2>
        <p className="mt-2 text-sm text-red-600">Please refresh and try again.</p>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-100/60 via-orange-50 to-teal-50 p-5 md:p-6">
        <p className="page-kicker mb-1">Transactions</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
            All transactions
          </h2>
          <p className="text-sm text-slate-600">
            Total: {transactions?.total || 0} transaction
            {transactions?.total !== 1 ? "s" : ""}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="h-10 rounded-xl border-slate-300 pl-9"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, name, or email..."
              value={searchQuery}
            />
          </div>
          <Select onValueChange={setStatusFilter} value={statusFilter}>
            <SelectTrigger className="h-10 rounded-xl border-slate-300">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {ORDER_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            className="h-10 rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            onClick={handleClearFilters}
            variant="outline"
          >
            Clear filters
          </Button>
        </div>
      </section>

      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Fulfillment</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredTransactions.length ? (
              <TableRow>
                <TableCell className="py-10 text-center text-slate-500" colSpan={7}>
                  No transactions found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-semibold">#{transaction.id.slice(0, 8)}</TableCell>
                  <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">{transaction.buyer.name}</span>
                      <span className="text-xs text-slate-500">{transaction.buyer.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    ${transaction.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={transaction.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      label={fulfillmentStatusLabel(transaction.fulfillmentStatus)}
                      status={transaction.fulfillmentStatus}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      asChild
                      className="h-8 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      size="sm"
                      variant="outline"
                    >
                      <Link href={`/admin/transactions/${transaction.id}`}>View details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {!filteredTransactions.length ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-slate-500">
              No transactions found matching your filters.
            </CardContent>
          </Card>
        ) : (
          filteredTransactions.map((transaction) => (
            <Card className="rounded-2xl border-slate-200" key={transaction.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">ID #{transaction.id.slice(0, 8)}</p>
                    <p className="text-sm font-semibold text-slate-900">{transaction.buyer.name}</p>
                    <p className="text-xs text-slate-500">{transaction.buyer.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={transaction.paymentStatus} />
                    <StatusBadge
                      label={fulfillmentStatusLabel(transaction.fulfillmentStatus)}
                      status={transaction.fulfillmentStatus}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Date</p>
                    <p className="font-medium text-slate-800">
                      {formatDate(transaction.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Amount</p>
                    <p className="font-semibold text-slate-900">
                      ${transaction.totalAmount.toFixed(2)}
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  className="h-9 w-full rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  size="sm"
                  variant="outline"
                >
                  <Link href={`/admin/transactions/${transaction.id}`}>View details</Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pt-2">
          <RenderPagination
            currentPage={currentPage}
            nextPage={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            onPageChange={setCurrentPage}
            prevPage={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            totalPages={totalPages}
          />
        </div>
      )}
    </div>
  );
}
