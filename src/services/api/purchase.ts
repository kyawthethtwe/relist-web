import axiosInstance from "../axios.config";

/**
 * For calls that create an order, start a payment or move money. Each waits on
 * Stripe and the database, so the global 5 s timeout could abort a request the
 * server still completes: the order (or refund) would exist while the UI said
 * it failed.
 */
export const PAYMENT_REQUEST_TIMEOUT_MS = 30_000;

export interface ShippingInstructions {
  recipientName: string;
  phone: string;
  address: string;
  notes?: string;
}

// Money truth: written only by checkout/webhook/cancel/expiry/refund flows
export type PaymentStatus = "pending" | "paid" | "cancelled" | "expired" | "refunded";

// Shipping progress, derived by the backend from item statuses
export type FulfillmentStatus = "unfulfilled" | "in_transit" | "delivered" | "cancelled";

export type ItemStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled" | "expired";

export interface FulfillmentSummary {
  totalItems: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

export interface Transaction {
  id: string;
  buyerId: string;
  buyer: {
    id: string;
    name: string;
    email: string;
  };
  items: TransactionItem[];
  totalAmount: number;
  totalCommission: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  fulfillment: FulfillmentSummary;
  cancellationReason?: string;
  paymentIntentId?: string;
  shippingInstructions?: ShippingInstructions;
  expiresAt?: string;
  // When the payment succeeded; null while unpaid
  paidAt: string | null;
  // Unshipped items are cancelled and refunded after this; null on orders
  // paid before the ship-by rule existed
  shipByDeadline: string | null;
  // Sum of every refund so far: per-item cancellations and admin refunds
  refundedAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionItem {
  id: string;
  productId: string;
  product: {
    id: string;
    title: string;
    price: number;
    images: Array<{ url: string; isMain: boolean }>;
  };
  sellerId: string;
  seller: {
    id: string;
    name: string;
    email: string;
  };
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  commissionAmount: number;
  sellerPayout: number;
  status: ItemStatus;
  trackingNumber?: string;
  shippingMethod?: string;
  shippedAt?: string;
  deliveredAt?: string;
  // Set when this item's money went back to the buyer, whether by a buyer
  // cancellation, an admin refund or the unshipped-after-7-days sweep
  refundedAt: string | null;
  refundAmount: number | null;
  // Temporary aliases for backward compatibility if needed
  price?: number;
  commission?: number;
}

export interface TransactionListResponse {
  data: Transaction[];
  total: number;
  page: number;
  limit: number;
}

export interface TransactionItemListResponse {
  data: TransactionItem[];
  total: number;
  page: number;
  limit: number;
}

export interface BuyerTransactionStats {
  totalPurchases: number;
  totalSpent: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface SellerTransactionStats {
  totalSales: number;
  totalRevenue: number;
  totalCommission: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface TransactionStats {
  buyer: BuyerTransactionStats;
  seller: SellerTransactionStats;
  totalSpent: number;
  totalPurchases: number;
  totalRevenue: number;
  totalCommission: number;
  totalSales: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  paymentStatus?: PaymentStatus;
  fulfillmentStatus?: FulfillmentStatus;
  itemStatus?: ItemStatus;
  fromDate?: string;
  toDate?: string;
}

export interface UpdateItemStatus {
  // Sellers can only hand items to the carrier; delivery is confirmed
  // automatically by the backend
  status: "shipped";
  trackingNumber?: string;
  shippingMethod?: string;
}

function normalizeTransactionStats(payload: unknown): TransactionStats {
  const source = (payload as Record<string, unknown>) ?? {};
  const buyer = (source.buyer as BuyerTransactionStats | undefined) ?? undefined;
  const seller = (source.seller as SellerTransactionStats | undefined) ?? undefined;

  const normalizedBuyer: BuyerTransactionStats = {
    totalPurchases: Number(buyer?.totalPurchases ?? source.totalPurchases ?? 0),
    totalSpent: Number(buyer?.totalSpent ?? source.totalSpent ?? 0),
    pendingOrders: Number(buyer?.pendingOrders ?? source.pendingOrders ?? 0),
    completedOrders: Number(buyer?.completedOrders ?? source.completedOrders ?? 0),
  };

  const normalizedSeller: SellerTransactionStats = {
    totalSales: Number(seller?.totalSales ?? source.totalSales ?? 0),
    totalRevenue: Number(seller?.totalRevenue ?? source.totalRevenue ?? 0),
    totalCommission: Number(seller?.totalCommission ?? source.totalCommission ?? 0),
    pendingOrders: Number(seller?.pendingOrders ?? source.pendingOrders ?? 0),
    completedOrders: Number(seller?.completedOrders ?? source.completedOrders ?? 0),
  };

  return {
    buyer: normalizedBuyer,
    seller: normalizedSeller,
    totalSpent: normalizedBuyer.totalSpent,
    totalPurchases: normalizedBuyer.totalPurchases,
    totalRevenue: normalizedSeller.totalRevenue,
    totalCommission: normalizedSeller.totalCommission,
    totalSales: normalizedSeller.totalSales,
    pendingOrders: normalizedBuyer.pendingOrders + normalizedSeller.pendingOrders,
    completedOrders: normalizedBuyer.completedOrders + normalizedSeller.completedOrders,
  };
}

// get my purchase
export async function getPurchases(
  params: TransactionQueryParams
): Promise<TransactionListResponse> {
  const response = await axiosInstance.get("/transaction/my-purchases", { params });
  return response.data;
}

// Get my sales (as seller) transactions
export async function getMySales(
  params?: TransactionQueryParams
): Promise<TransactionListResponse> {
  const response = await axiosInstance.get("/transaction/my-sales", { params });
  return response.data;
}

//Get current user's transaction items (as seller)
export async function getMySalesItems(
  params?: TransactionQueryParams
): Promise<TransactionItemListResponse> {
  const response = await axiosInstance.get("/transaction/my-sales-items", { params });
  const payload = response.data as TransactionItemListResponse | TransactionItem[];

  // Backward compatible normalization in case an older backend returns array only.
  if (Array.isArray(payload)) {
    return {
      data: payload,
      total: payload.length,
      page: params?.page ?? 1,
      limit: params?.limit ?? payload.length,
    };
  }

  return payload;
}

// Get my statistics
export async function getMyStats(): Promise<TransactionStats> {
  const response = await axiosInstance.get("/transaction/my-stats");
  return normalizeTransactionStats(response.data);
}

//get all transaction (for admin)
export async function getAllTransactions(
  params?: TransactionQueryParams
): Promise<TransactionListResponse> {
  const response = await axiosInstance.get("/transaction", { params });
  return response.data;
}

//get single transaction details
export async function getTransactionDetails(transactionId: string): Promise<Transaction> {
  const response = await axiosInstance.get(`/transaction/${transactionId}`);
  return response.data;
}

//update transaction item status
export async function updateTransactionItem(
  itemId: string,
  data: UpdateItemStatus
): Promise<TransactionItem> {
  const response = await axiosInstance.patch(`/transaction/item/${itemId}`, data);
  return response.data;
}

// Buyer cancels the whole order: a pending one is released, a paid one with
// nothing shipped is refunded in full
export async function cancelTransaction(
  transactionId: string,
  reason?: string
): Promise<Transaction> {
  const response = await axiosInstance.delete(`/transaction/${transactionId}`, {
    data: { reason },
    timeout: PAYMENT_REQUEST_TIMEOUT_MS,
  });
  return response.data;
}

// Buyer cancels one paid, unshipped item of a paid order (partial refund)
export async function cancelTransactionItem(itemId: string, reason?: string): Promise<Transaction> {
  const response = await axiosInstance.delete(`/transaction/item/${itemId}`, {
    data: { reason },
    timeout: PAYMENT_REQUEST_TIMEOUT_MS,
  });
  return response.data;
}

// Admin refunds whatever is left of a paid order
export async function refundTransaction(
  transactionId: string,
  reason?: string
): Promise<Transaction> {
  const response = await axiosInstance.patch(
    `/transaction/${transactionId}`,
    { paymentStatus: "refunded", cancellationReason: reason },
    { timeout: PAYMENT_REQUEST_TIMEOUT_MS }
  );
  return response.data;
}

// Admin refunds one item, at any stage
export async function refundTransactionItem(itemId: string, reason?: string): Promise<Transaction> {
  const response = await axiosInstance.post(
    `/transaction/item/${itemId}/refund`,
    { reason },
    { timeout: PAYMENT_REQUEST_TIMEOUT_MS }
  );
  return response.data;
}
