"use client";

import RenderPagination from "@/components/pagination";
import { OrderStatusBadge } from "@/components/theme/StatusBadge";
import { ORDER_FILTER_OPTIONS, orderFilterToParams } from "@/lib/order-status";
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
import { useGetMySales } from "@/services/queries/usePurchasesQuery";
import { useUserStore } from "@/services/stores/user";
import { Filter, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function SellerSalesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useUserStore();

  const limit = 10;
  const {
    data: sales,
    isLoading,
    error,
  } = useGetMySales({
    page: currentPage,
    limit,
    ...orderFilterToParams(statusFilter),
  });

  const filteredSales =
    sales?.data?.filter((sale) => sale.id.toLowerCase().includes(searchQuery.toLowerCase())) || [];

  const totalPages = sales ? Math.ceil(sales.total / limit) : 1;

  const handleClearFilters = () => {
    setStatusFilter("all");
    setSearchQuery("");
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-lime-deep border-t-transparent" />
          <p className="text-sm text-ink-soft">Loading your sales...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load sales</h2>
        <p className="mt-2 text-sm text-red-600">Please refresh and try again.</p>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!sales?.data?.length && statusFilter === "all" && !searchQuery) {
    return (
      <div className="space-y-5">
        <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
          <p className="page-kicker mb-1">Sales</p>
          <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
            Your sales orders
          </h2>
          <p className="mt-2 text-sm text-ink-soft md:text-base">
            Track all completed and in-progress sales from one dashboard.
          </p>
        </section>
        <div className="rounded-2xl border border-line bg-paper/70 p-8 text-center">
          <h3 className="text-lg font-bold text-ink">No sales yet</h3>
          <p className="mt-2 text-sm text-ink-soft">Publish listings to start receiving orders.</p>
          <Button asChild className="mt-5 h-10 rounded-xl">
            <Link href="/dashboard/listings/create">Create listing</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <p className="page-kicker mb-1">Sales</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">
            Your sales orders
          </h2>
          <p className="text-sm text-ink-soft">
            Total: {sales?.total || 0} sale{sales?.total !== 1 ? "s" : ""}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-4 md:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-soft">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45" />
            <Input
              className="h-10 rounded-xl border-line pl-9"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID..."
              value={searchQuery}
            />
          </div>
          <Select onValueChange={setStatusFilter} value={statusFilter}>
            <SelectTrigger className="h-10 rounded-xl border-line">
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
            className="h-10 rounded-xl border-line bg-white text-ink-soft hover:bg-accent"
            onClick={handleClearFilters}
            variant="outline"
          >
            Clear filters
          </Button>
        </div>
      </section>

      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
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
            {!filteredSales.length ? (
              <TableRow>
                <TableCell className="py-10 text-center text-ink-soft" colSpan={6}>
                  No sales found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredSales.map((sale) => {
                const myItems = sale.items.filter((item) => item.seller.id === user?.id);
                const myTotal = myItems.reduce(
                  (acc, item) => acc + item.unitPrice * item.quantity,
                  0
                );
                const myItemsCount = myItems.reduce((acc, item) => acc + item.quantity, 0);

                return (
                  <TableRow key={sale.id}>
                    <TableCell className="font-semibold">#{sale.id.slice(0, 8)}</TableCell>
                    <TableCell>{formatDate(sale.createdAt)}</TableCell>
                    <TableCell>{myItemsCount} item(s)</TableCell>
                    <TableCell className="font-semibold">${myTotal.toFixed(2)}</TableCell>
                    <TableCell>
                      <OrderStatusBadge transaction={sale} />
                    </TableCell>
                    <TableCell>
                      <Button
                        asChild
                        className="h-8 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
                        size="sm"
                        variant="outline"
                      >
                        <Link href={`/dashboard/sales/${sale.id}`}>Manage sale</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {!filteredSales.length ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-ink-soft">
              No sales found matching your filters.
            </CardContent>
          </Card>
        ) : (
          filteredSales.map((sale) => {
            const myItems = sale.items.filter((item) => item.seller.id === user?.id);
            const myTotal = myItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
            const myItemsCount = myItems.reduce((acc, item) => acc + item.quantity, 0);

            return (
              <Card className="rounded-2xl border-line" key={sale.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-ink-soft">Order ID</p>
                      <p className="text-sm font-semibold text-ink">#{sale.id.slice(0, 8)}</p>
                    </div>
                    <OrderStatusBadge transaction={sale} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-ink-soft">Date</p>
                      <p className="font-medium text-ink">{formatDate(sale.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-ink-soft">Your items</p>
                      <p className="font-medium text-ink">{myItemsCount} item(s)</p>
                    </div>
                  </div>
                  <div className="border-t border-line pt-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm text-ink-soft">Your total</span>
                      <span className="text-lg font-black text-ink">${myTotal.toFixed(2)}</span>
                    </div>
                    <Button
                      asChild
                      className="h-9 w-full rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
                      size="sm"
                      variant="outline"
                    >
                      <Link href={`/dashboard/sales/${sale.id}`}>Manage sale</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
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
