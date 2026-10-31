import axiosInstance from "../axios.config";

export interface UserAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface UserProfileResponse {
  id: string;
  name: string;
  email: string;
  role?: "user" | "admin";
  phone?: string | null;
  avatarUrl?: string | null;
  address?: UserAddress | null;
  // ISO timestamp, null until the address is verified
  emailVerifiedAt?: string | null;
  // Set while an email change waits for its confirmation link; only the
  // profile endpoints return it
  pendingEmail?: string | null;
}

// No email: changing it goes through requestEmailChange, which needs the
// current password and a link opened in the new inbox
export interface UpdateMyProfilePayload {
  name?: string;
  phone?: string;
  address?: UserAddress;
}

export interface AuthResponse {
  user: UserProfileResponse;
}

export async function getUserProfile(): Promise<UserProfileResponse> {
  try {
    const response = await axiosInstance.get<UserProfileResponse>("/auth/profile");
    return response.data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
}

// Starts a signup. Nobody is signed in: the account is pending until the
// emailed link is opened, and signing up again with the same email replaces
// it and sends a new link.
export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<{ message: string; email: string }> {
  try {
    const response = await axiosInstance.post<{ message: string; email: string }>(
      "/auth/register",
      data
    );
    return response.data;
  } catch (error) {
    console.error("Registration error:", error);
    throw error;
  }
}

export async function loginUser(data: { email: string; password: string }): Promise<AuthResponse> {
  try {
    const response = await axiosInstance.post<AuthResponse>("/auth/login", data);
    return response.data;
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
}

export type DemoRole = "buyer" | "seller" | "admin";

// One-click sign-in as a seeded demo account; sets the same cookies as
// loginUser. 404 when the server has demo sign-in turned off.
export async function demoLoginUser(role: DemoRole): Promise<AuthResponse> {
  try {
    const response = await axiosInstance.post<AuthResponse>("/auth/demo-login", { role });
    return response.data;
  } catch (error) {
    console.error("Demo login error:", error);
    throw error;
  }
}

export async function logoutUser() {
  try {
    const response = await axiosInstance.post("/auth/logout");
    return response.data;
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
}

export async function requestPasswordReset(email: string) {
  try {
    const response = await axiosInstance.post("/auth/forgot-password", { email });
    return response.data;
  } catch (error) {
    console.error("Request password reset error:", error);
    throw error;
  }
}

export async function resetPassword(data: { email: string; token: string; newPassword: string }) {
  try {
    const response = await axiosInstance.post("/auth/reset-password", data);
    return response.data;
  } catch (error) {
    console.error("Reset password error:", error);
    throw error;
  }
}

export async function getMyProfile(): Promise<UserProfileResponse> {
  try {
    const response = await axiosInstance.get<UserProfileResponse>("/users/me");
    return response.data;
  } catch (error) {
    console.error("Get profile error:", error);
    throw error;
  }
}

export async function updateMyProfile(data: UpdateMyProfilePayload): Promise<UserProfileResponse> {
  try {
    const response = await axiosInstance.patch<UserProfileResponse>("/users/me", data);
    return response.data;
  } catch (error) {
    console.error("Update profile error:", error);
    throw error;
  }
}

export async function uploadAvatar(file: File): Promise<UserProfileResponse> {
  const formData = new FormData();
  formData.append("avatar", file);

  try {
    const response = await axiosInstance.post<UserProfileResponse>("/users/me/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      // The server uploads to Cloudinary before it responds, which can take
      // longer than the global 5s timeout on a slow connection
      timeout: 60000,
    });
    return response.data;
  } catch (error) {
    console.error("Upload avatar error:", error);
    throw error;
  }
}

export interface RequestEmailChangeResponse {
  message: string;
  pendingEmail: string;
}

export async function requestEmailChange(data: {
  newEmail: string;
  currentPassword: string;
}): Promise<RequestEmailChangeResponse> {
  try {
    const response = await axiosInstance.post<RequestEmailChangeResponse>(
      "/auth/change-email",
      data
    );
    return response.data;
  } catch (error) {
    console.error("Request email change error:", error);
    throw error;
  }
}

export async function confirmEmailChange(
  token: string
): Promise<{ message: string; email: string }> {
  try {
    const response = await axiosInstance.post<{ message: string; email: string }>(
      "/auth/confirm-email-change",
      { token }
    );
    return response.data;
  } catch (error) {
    console.error("Confirm email change error:", error);
    throw error;
  }
}

// email is the address that was verified, so the page can tell whether it
// belongs to the account signed in on this browser
export async function verifyEmail(token: string): Promise<{ message: string; email: string }> {
  try {
    const response = await axiosInstance.post<{ message: string; email: string }>(
      "/auth/verify-email",
      { token }
    );
    return response.data;
  } catch (error) {
    console.error("Verify email error:", error);
    throw error;
  }
}
