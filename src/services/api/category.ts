import axiosInstance from "@/services/axios.config";
export interface ICategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  images?: { url: string; alt?: string }[];
}

export const getCategories = async (): Promise<ICategory[]> => {
  const response = await axiosInstance.get<ICategory[]>("/category");
  return response.data;
};
