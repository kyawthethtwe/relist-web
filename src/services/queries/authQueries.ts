import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { loginUser, logoutUser, registerUser } from "../api/auths";
import { useUserStore } from "../stores/user";

export function useRegister() {
  const { setUser } = useUserStore();
  return useMutation({
    mutationFn: (data: { name: string, email: string, password: string }) => registerUser(data),
    onSuccess: (response) => {
      if (response.user) {
        setUser(response.user);
      }
      toast.success("Registration successful!");
    },
    onError: () => {
      toast.error("Registration failed.");
    },
  });
}

export function useLogin() {
  const { setUser } = useUserStore();
  return useMutation({
    mutationFn: (data: { email: string, password: string }) => loginUser(data),
    onSuccess: (response) => {
      if (response.user) {
        setUser(response.user);
      }
      toast.success("Login successful!");
    },
    onError: () => {
      toast.error("Login failed. Please check your credentials.");
    },
  });
}

// export function useGetUserProfile() {
//   // const { setUser } = useUserStore();

//   const query = useQuery({
//     queryKey: ["userProfile"],
//     queryFn: getUserProfile,
//   });

//   // // Sync data to Zustand store when query succeeds
//   // useEffect(() => {
//   //   if (query.isSuccess && query.data) {
//   //     setUser(query.data);
//   //   } else if (query.isError) {
//   //     setUser(null);
//   //   }
//   // }, [query.isSuccess, query.isError, query.data, setUser]);

//   return query;
// }

export function useLogout() {
  const { setUser } = useUserStore();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      setUser(null);
      toast.success("Logged out successfully!");

      // Redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
    },
    onError: () => {
      toast.error("Failed to logout.");
    },
  });
}
