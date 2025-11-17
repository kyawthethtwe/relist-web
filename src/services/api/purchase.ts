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
  status: 'pending' | 'paid' | 'shipping' | 'completed' | 'cancelled' | 'refunded';
  cancellationReason?: string;
  paymentIntentId?: string;
  shippingInstructions?: ShippingInstructions;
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
  price: number;
  commission: number;
  status: string;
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

// get my purchase
export async function getPurchases(params: TransactionQueryParams): Promise<TransactionListResponse> {
    const response = await axiosInstance.get('/transaction/my-purchases', { params });
    return response.data;
}

// Get my sales (as seller)
export async function getMySales(params?: TransactionQueryParams): Promise<TransactionListResponse> {
  const response = await axiosInstance.get('/transaction/my-sales', { params });
  return response.data;
}

// Get single transaction details
export async function getTransaction(id: string): Promise<Transaction> {
  const response = await axiosInstance.get(`/transaction/${id}`);
  return response.data;
}

// Get my statistics
export async function getMyStats(): Promise<TransactionStats> {
    const response = await axiosInstance.get('/transaction/my-stats');
    return response.data;
}