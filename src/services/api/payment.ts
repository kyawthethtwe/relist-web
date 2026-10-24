import axiosInstance from "../axios.config";
import { PAYMENT_REQUEST_TIMEOUT_MS, ShippingInstructions, Transaction } from "./purchase";

export interface CreateTransactionItem {
  productId: string;
  quantity: number;
}

export interface CreateTransactionDto {
  items: CreateTransactionItem[];
  shippingInfo: ShippingInstructions;
}

export interface CreatePaymentIntentDto {
  transactionId: string;
}

export interface PaymentIntentResponse {
  clientSecret: string | null;
  transactionId: string;
}

// Create new transaction (reserves stock)
export const createTransaction = async (data: CreateTransactionDto): Promise<Transaction> => {
  const response = await axiosInstance.post("/transaction", data, {
    timeout: PAYMENT_REQUEST_TIMEOUT_MS,
  });
  return response.data;
};

// Create payment intent for transaction
export const createPaymentIntent = async (
  data: CreatePaymentIntentDto
): Promise<PaymentIntentResponse> => {
  const response = await axiosInstance.post("/transaction/payment-intent", data, {
    timeout: PAYMENT_REQUEST_TIMEOUT_MS,
  });
  return response.data;
};

// Confirm payment after Stripe success
export const confirmPayment = async (
  transactionId: string,
  paymentIntentId: string
): Promise<Transaction> => {
  const response = await axiosInstance.post(`/transaction/confirm-payment/${transactionId}`, {
    paymentIntentId,
  });
  return response.data;
};

// Get transaction details (for order confirmation page)
export const getTransaction = async (transactionId: string): Promise<Transaction> => {
  const response = await axiosInstance.get(`/transaction/${transactionId}`);
  return response.data;
};
