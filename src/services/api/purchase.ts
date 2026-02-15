import axiosInstance from "../axios.config";

export interface ShippingInstructions {
  recipientName: string;
  phone: string;
  address: string;
  notes?: string;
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
  status: 'pending' | 'paid' | 'shipping' | 'completed' | 'cancelled' | 'refunded' | 'expired';
  cancellationReason?: string;
  paymentIntentId?: string;
  shippingInstructions?: ShippingInstructions;
  expiresAt?: string;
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
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'expired';
  trackingNumber?: string;
  shippingMethod?: string;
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

export interface TransactionStats {
  totalSpent: number;
  totalPurchases: number;
  totalRevenue: number;
  totalSales: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  fromDate?: string;
  toDate?: string;
}

export interface UpdateItemStatus{
  status: "processing" | "shipped" | "delivered" | "cancelled";
  trackingNumber?: string;
  shippingMethod?: string;
}

// get my purchase
export async function getPurchases(params: TransactionQueryParams): Promise<TransactionListResponse> {
    const response = await axiosInstance.get('/transaction/my-purchases', { params });
    return response.data;
}

// Get my sales (as seller) transactions
export async function getMySales(params?: TransactionQueryParams): Promise<TransactionListResponse> {
  const response = await axiosInstance.get('/transaction/my-sales', { params });
  return response.data;
}

//Get current user's transaction items (as seller)
export async function getMySalesItems(params?: TransactionQueryParams): Promise<TransactionItem[]> {
    const response = await axiosInstance.get('/transaction/my-sales-items', { params });
    return response.data;
}

// Get my statistics
export async function getMyStats(): Promise<TransactionStats> {
    const response = await axiosInstance.get('/transaction/my-stats');
    return response.data;
}

//get all transaction (for admin)
export async function getAllTransactions(params?: TransactionQueryParams): Promise<TransactionListResponse> {
    const response = await axiosInstance.get('/transaction', { params });
    return response.data;
}

//get single transaction details
export async function getTransactionDetails(transactionId: string): Promise<Transaction> {
    const response = await axiosInstance.get(`/transaction/${transactionId}`);
    return response.data;
}

//update transaction details
export async function updateTransactionDetails(transactionId: string, data: Partial<Transaction>): Promise<Transaction> {
    const response = await axiosInstance.patch(`/transaction/${transactionId}`, data);
    return response.data;
}
//update transaction item status
export async function updateTransactionItem(itemId: string, data: UpdateItemStatus): Promise<TransactionItem> {
    const response = await axiosInstance.patch(`/transaction/item/${itemId}`, data);
    return response.data;
}


//cancel transaction
export async function cancelTransaction(transactionId: string, reason: string): Promise<Transaction> {
    const response = await axiosInstance.delete(`/transaction/${transactionId}`, {
      data: { reason },
    });
    return response.data;
}
