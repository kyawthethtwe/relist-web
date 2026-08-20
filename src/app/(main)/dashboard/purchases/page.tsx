"use client";

import RenderPagination from "@/components/pagination";
import { OrderStatusBadge } from "@/components/theme/StatusBadge";
import { ORDER_FILTER_OPTIONS, orderFilterToParams } from "@/lib/order-status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { useCancelTransaction, useGetPurchases } from "@/services/queries/usePurchasesQuery";
import { Download, Filter, RotateCcw, Search, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function PurchasesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const limit = 10;

  const {
    data: purchases,
    isLoading,
    error,
    refetch,
  } = useGetPurchases({
    page: currentPage,
    limit,
    ...orderFilterToParams(statusFilter),
  });

  const filteredPurchases =
    purchases?.data?.filter((purchase) =>
      purchase.id.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const totalPages = purchases ? Math.ceil(purchases.total / limit) : 1;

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
          <p className="text-sm text-ink-soft">Loading your purchases...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="text-xl font-bold text-red-700">Failed to load purchases</h2>
        <p className="mt-2 text-sm text-red-600">Please try again in a moment.</p>
        <Button className="mt-4 h-10 rounded-xl" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!purchases?.data?.length && statusFilter === "all" && !searchQuery) {
    return (
      <div className="space-y-5">
        <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
          <p className="page-kicker mb-1">Purchases</p>
          <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">Your orders</h2>
          <p className="mt-2 text-sm text-ink-soft md:text-base">
            Track all your Relist orders in one place.
          </p>
        </section>
        <div className="rounded-2xl border border-line bg-paper/70 p-8 text-center">
          <h3 className="text-lg font-bold text-ink">No purchases yet</h3>
          <p className="mt-2 text-sm text-ink-soft">You have not completed an order yet.</p>
          <Button asChild className="mt-5 h-10 rounded-xl">
            <Link href="/products">Browse products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-l-4 border-line border-l-lime bg-white p-5 md:p-6">
        <p className="page-kicker mb-1">Purchases</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black tracking-tight text-ink md:text-3xl">Your orders</h2>
          <p className="text-sm text-ink-soft">
            Total: {purchases?.total || 0} order{purchases?.total !== 1 ? "s" : ""}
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
              <TableHead>Purchase ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredPurchases.length ? (
              <TableRow>
                <TableCell className="py-10 text-center text-ink-soft" colSpan={6}>
                  No purchases found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredPurchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-semibold">#{purchase.id.slice(0, 8)}</TableCell>
                  <TableCell>{formatDate(purchase.createdAt)}</TableCell>
                  <TableCell>{purchase.items?.length || 0} item(s)</TableCell>
                  <TableCell className="font-semibold">
                    ${purchase.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge transaction={purchase} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        asChild
                        className="h-8 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
                        size="sm"
                        variant="outline"
                      >
                        <Link href={`/dashboard/purchases/${purchase.id}`}>Details</Link>
                      </Button>
                      {purchase.paymentStatus === "pending" && (
                        <CancelOrderButton
                          onCancelSuccess={() => refetch()}
                          transactionId={purchase.id}
                        />
                      )}
                      {purchase.paymentStatus === "paid" && (
                        <>
                          <Button
                            className="h-8 w-8 rounded-lg"
                            size="icon"
                            title="Reorder"
                            variant="ghost"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            className="h-8 w-8 rounded-lg"
                            size="icon"
                            title="Download Invoice"
                            variant="ghost"
                          >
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

      <div className="space-y-3 md:hidden">
        {!filteredPurchases.length ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-ink-soft">
              No purchases found matching your filters.
            </CardContent>
          </Card>
        ) : (
          filteredPurchases.map((purchase) => (
            <Card className="rounded-2xl border-line" key={purchase.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-ink-soft">Order ID</p>
                    <p className="text-sm font-semibold text-ink">#{purchase.id.slice(0, 8)}</p>
                  </div>
                  <OrderStatusBadge transaction={purchase} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-ink-soft">Date</p>
                    <p className="font-medium text-ink">{formatDate(purchase.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-soft">Items</p>
                    <p className="font-medium text-ink">{purchase.items?.length || 0} item(s)</p>
                  </div>
                </div>
                <div className="border-t border-line pt-3">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm text-ink-soft">Total</span>
                    <span className="text-lg font-black text-ink">
                      ${purchase.totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      asChild
                      className="h-9 rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
                      size="sm"
                      variant="outline"
                    >
                      <Link href={`/dashboard/purchases/${purchase.id}`}>View details</Link>
                    </Button>
                    {purchase.paymentStatus === "pending" && (
                      <CancelOrderButton
                        fullWidth
                        onCancelSuccess={() => refetch()}
                        transactionId={purchase.id}
                      />
                    )}
                  </div>
                </div>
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

function CancelOrderButton({
  transactionId,
  onCancelSuccess,
  fullWidth = false,
}: {
  transactionId: string;
  onCancelSuccess: () => void;
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cancelMutation = useCancelTransaction();

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync({ transactionId, reason: "Buyer cancelled" });
      setOpen(false);
      onCancelSuccess();
    } catch (error) {
      console.error("Failed to cancel order:", error);
    }
  };

  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <AlertDialogTrigger asChild>
        <Button
          className={
            fullWidth
              ? "h-9 w-full rounded-lg border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
              : "h-8 w-8 rounded-lg text-red-700 hover:bg-red-100"
          }
          size="sm"
          variant="ghost"
        >
          <X className={`h-4 w-4 ${fullWidth ? "mr-1" : ""}`} />
          {fullWidth && "Cancel order"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
          <AlertDialogDescription>
            This will cancel your pending order. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep order</AlertDialogCancel>
          <AlertDialogAction disabled={cancelMutation.isPending} onClick={handleCancel}>
            {cancelMutation.isPending ? "Cancelling..." : "Cancel order"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
