import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  confirmEmailChange,
  demoLoginUser,
  type DemoRole,
  getMyProfile,
  loginUser,
  logoutUser,
  registerUser,
  requestEmailChange,
  requestPasswordReset,
  resetPassword,
  type AuthResponse,
  type UpdateMyProfilePayload,
  updateMyProfile,
  uploadAvatar,
  type UserProfileResponse,
  verifyEmail,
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
  // Kept undefined when the response leaves them out (login has no
  // pendingEmail), so "unknown" never reads as "none"
  emailVerifiedAt: profile.emailVerifiedAt,
  pendingEmail: profile.pendingEmail,
});

const MY_PROFILE_KEY = ["myProfile"];

const mapAuthResponseToStoreUser = (response: AuthResponse) => mapProfileToStoreUser(response.user);

// No sign-in here: the page asks the person to open the emailed link, which
// is what completes the account
export function useRegister() {
  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string }) => registerUser(data),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Registration failed."));
    },
  });
}

// What every sign-in does once the cookies are set. There is no query cache
// to invalidate: the pages a sign-in leads to sit under another root layout,
// so reaching them is a full page load with a fresh QueryClient.
function useOnSignedIn() {
  const { setUser } = useUserStore();
  return (response: AuthResponse) => {
    if (response.user) {
      setUser(mapAuthResponseToStoreUser(response));
    }
    toast.success("Login successful!");
  };
}

export function useLogin() {
  const onSignedIn = useOnSignedIn();
  return useMutation({
    mutationFn: (data: { email: string; password: string }) => loginUser(data),
    onSuccess: onSignedIn,
    // No error toast: the login form shows the reason inline.
  });
}

export function useDemoLogin() {
  const onSignedIn = useOnSignedIn();
  return useMutation({
    mutationFn: (role: DemoRole) => demoLoginUser(role),
    onSuccess: onSignedIn,
    onError: (error) => {
      // 404: the server has DEMO_LOGIN_ENABLED off, or the account isn't seeded
      const status = getApiErrorStatus(error);
      toast.error(
        status === 404
          ? "Demo sign-in isn't enabled on this server"
          : status === 429
            ? "Too many attempts, try again in a minute"
            : getApiErrorMessage(error, "Couldn't sign in. Please try again.")
      );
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

export function useMyProfile({ enabled = true }: { enabled?: boolean } = {}) {
  const { setUser } = useUserStore();

  const query = useQuery({
    queryKey: MY_PROFILE_KEY,
    queryFn: getMyProfile,
    enabled,
  });

  useEffect(() => {
    if (query.data) {
      setUser(mapProfileToStoreUser(query.data));
    }
  }, [query.data, setUser]);

  return query;
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  const { setUser } = useUserStore();

  return useMutation({
    mutationFn: (data: UpdateMyProfilePayload) => updateMyProfile(data),
    onSuccess: (profile) => {
      // The cache too: the settings page shows the name from it, and its form
      // resets to it, which is what Discard goes back to
      queryClient.setQueryData(MY_PROFILE_KEY, profile);
      setUser(mapProfileToStoreUser(profile));
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { setUser } = useUserStore();

  return useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
    onSuccess: (profile) => {
      // The cache too: the settings page reads the photo from it first
      queryClient.setQueryData(MY_PROFILE_KEY, profile);
      setUser(mapProfileToStoreUser(profile));
      toast.success("Profile photo updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Couldn't upload the photo. Please try again."));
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

export function useRequestEmailChange() {
  const queryClient = useQueryClient();
  const { updateProfile } = useUserStore();

  return useMutation({
    mutationFn: (data: { newEmail: string; currentPassword: string }) => requestEmailChange(data),
    onSuccess: ({ pendingEmail }) => {
      updateProfile({ pendingEmail });
      void queryClient.invalidateQueries({ queryKey: MY_PROFILE_KEY });
      toast.success(`Check ${pendingEmail} for a link to confirm the change.`);
    },
    // No error toast: the form shows the reason next to the field it is about.
  });
}

// The link pages may be open in a browser signed in to some other account, so
// the stored user is only touched when the response names an address it holds.
export function useConfirmEmailChange() {
  return useMutation({
    mutationFn: (token: string) => confirmEmailChange(token),
    onSuccess: ({ email }) => {
      const { user, updateProfile } = useUserStore.getState();
      if (user?.pendingEmail === email) {
        updateProfile({ email, pendingEmail: null, emailVerifiedAt: new Date().toISOString() });
      }
    },
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => verifyEmail(token),
    onSuccess: ({ email }) => {
      const { user, updateProfile } = useUserStore.getState();
      if (user?.email === email) {
        updateProfile({ emailVerifiedAt: new Date().toISOString() });
      }
    },
  });
}
