import axios from "axios";
import { useAuthStore } from "@/lib/store/authStore";

export const proxyApi = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

proxyApi.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !/\/auth\/(login|register)(?:[?#]|$)/.test(error.config?.url ?? "")
    ) {
      useAuthStore.getState().clearIsAuthenticated();
    }

    return Promise.reject(error);
  },
);
