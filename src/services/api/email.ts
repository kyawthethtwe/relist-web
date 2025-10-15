import axiosInstance from "../axios.config";

export function submitContactForm(data: { name: string; email: string; message: string }) {
  return axiosInstance.post("/contact", data);
}