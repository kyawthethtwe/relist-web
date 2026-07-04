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
}

export interface UpdateMyProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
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

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  try {
    const response = await axiosInstance.post<AuthResponse>("/auth/register", data);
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
