import axios from "axios";

// Same-origin: next.config.ts rewrites /api/* to the backend, so the auth
// cookies belong to this app's host rather than the API's.
export const BASE_URL = "/api";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const AUTH_REFRESH_PATH = "/auth/refresh";
let refreshPromise: Promise<void> | null = null;

const shouldSkipRefresh = (url?: string) => {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/demo-login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/logout") ||
    url.includes(AUTH_REFRESH_PATH)
  );
};

const clearSessionAndRedirect = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("user-storage");
  window.location.href = "/auth/login";
};

const refreshAccessToken = async (): Promise<void> => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${BASE_URL}${AUTH_REFRESH_PATH}`,
        {},
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as
      | (typeof error.config & { _retry?: boolean })
      | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(requestUrl)
    ) {
      originalRequest._retry = true;

      try {
        await refreshAccessToken();
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearSessionAndRedirect();
        return Promise.reject(refreshError);
      }
    }

    // A 401 from login means the password was wrong, not that a session
    // expired. Reloading onto /auth/login would wipe the error the form shows.
    if (status === 401 && !requestUrl?.includes("/auth/login")) {
      clearSessionAndRedirect();
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
