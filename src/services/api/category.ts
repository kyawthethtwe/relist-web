import axiosInstance from "@/services/axios.config";
import type { Category } from "@/types/IProduct";

export const getCategories = async (): Promise<Category[]> => {
  const response = await axiosInstance.get<Category[]>("/category");
  return response.data;
};
