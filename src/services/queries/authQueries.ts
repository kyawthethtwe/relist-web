import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  getMyProfile,
  loginUser,
  logoutUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
  type AuthResponse,
  type UpdateMyProfilePayload,
  updateMyProfile,
  type UserProfileResponse,
} from "../api/auths";
import { useUserStore } from "../stores/user";

const mapProfileToStoreUser = (profile: UserProfileResponse) => ({
  id: profile.id,
  name: profile.name,
  email: profile.email,
  role: profile.role,
  phone: profile.phone ?? undefined,
  avatar: profile.avatarUrl ?? undefined,
  avatarUrl: profile.avatarUrl ?? undefined,
  address: profile.address ?? undefined,
});

const mapAuthResponseToStoreUser = (response: AuthResponse) => mapProfileToStoreUser(response.user);

export function useRegister() {
  const { setUser } = useUserStore();
  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string }) => registerUser(data),
    onSuccess: (response) => {
      if (response.user) {
        setUser(mapAuthResponseToStoreUser(response));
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
    mutationFn: (data: { email: string; password: string }) => loginUser(data),
    onSuccess: (response) => {
      if (response.user) {
        setUser(mapAuthResponseToStoreUser(response));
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

export function useMyProfile() {
  const { setUser } = useUserStore();

  const query = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
  });

  useEffect(() => {
    if (query.data) {
      setUser(mapProfileToStoreUser(query.data));
    }
  }, [query.data, setUser]);

  return query;
}

export function useUpdateMyProfile() {
  const { setUser } = useUserStore();

  return useMutation({
    mutationFn: (data: UpdateMyProfilePayload) => updateMyProfile(data),
    onSuccess: (profile) => {
      setUser(mapProfileToStoreUser(profile));
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (data: { email: string }) => requestPasswordReset(data.email),
    onError: () => {
      toast.error("Failed to send reset link. Please try again.");
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { email: string; token: string; newPassword: string }) =>
      resetPassword(data),
    onSuccess: () => {
      toast.success("Password reset successful!");
    },
    onError: () => {
      toast.error("Password reset failed. Please request a new link.");
    },
  });
}
