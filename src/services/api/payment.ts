import axiosInstance from "../axios.config";
export interface CreateTransactionData {
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  shippingInfo: {
    recipientName: string;
    phone: string;
    address: string;
    notes?: string;
  };
}

export const createTransaction = async (data: CreateTransactionData) => {
  const response = await axiosInstance.post('/transaction', data);
  return response.data;
}

export const createPaymentIntent = async (transactionId: string,) => {
    const response = await axiosInstance.post(
      `/transaction/payment-intent`,{ transactionId }
    );
    return response.data; // { clientSecret: string, transactionId: string }
}

export const confirmPayment = async (transactionId: string, paymentIntentId: string) => {
    const response = await axiosInstance.post(
      `/transaction/confirm-payment/${transactionId}`,
      { paymentIntentId },
    );
    return response.data;
  }

export const getTransaction = async (transactionId: string) => {
    const response = await axiosInstance.get(
      `/transaction/${transactionId}`
    );
    return response.data;
}