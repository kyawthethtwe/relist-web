import axiosInstance from "../axios.config";

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  images?: { url: string; alt?: string }[];
}

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await axiosInstance.get(`/category`);
    return response.data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}
