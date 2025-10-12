import axios from "axios";
export const BASE_URL = process.env.BACKEND_URL || "http://localhost:3000";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
    "Content-Encoding": "gzip",
  },
});

export default axiosInstance;
