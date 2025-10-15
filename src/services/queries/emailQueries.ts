import { submitContactForm } from "../api/email";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useSubmitContactForm = () => {
  return useMutation({
    mutationFn: (data: { name: string; email: string; message: string }) => 
      submitContactForm(data),
    onSuccess: () => {
      toast.success("Message sent successfully!");
    },
    onError: (error) => {
      console.error("Error submitting contact form:", error);
      toast.error("Failed to send message. Please try again.");
    },
  });
};