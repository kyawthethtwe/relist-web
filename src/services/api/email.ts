import axiosInstance from "../axios.config";

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  captchaToken: string;
}

export function submitContactForm(data: ContactFormData) {
  return axiosInstance.post("/contact", data);
}
