import { registerUser, loginUser } from "../api/auths";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useRegister() {
  return useMutation({
    mutationFn: (data: {name: string, email: string, password: string}) => registerUser(data),
    onSuccess: () => {
      toast.success("Registration successful!");
    },
    onError: () => {
      toast.error("Registration failed.");
    },
  });
}
export function useLogin() {
  return useMutation({
    mutationFn: (data: {email: string, password: string}) => loginUser(data),
    onSuccess: () => {
      toast.success("Login successful!");
    },
    onError: () => {
      toast.error("Login failed. Please check your credentials.");
    },
  });
}   