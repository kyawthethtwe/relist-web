import axios from "axios";
// export const BASE_URL = "https://fakestoreapi.com";
export const BASE_URL = process.env.BASE_URL;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
    "Content-Encoding": "gzip",
  },
});

export default axiosInstance;
