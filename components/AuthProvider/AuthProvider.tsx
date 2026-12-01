"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import axios from "axios";

import { getMe } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import type { User } from "@/types/user";

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  const pathname = usePathname();

  const setUser = useAuthStore((state) => state.setUser);
  const setAuthChecked = useAuthStore((state) => state.setAuthChecked);
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );

  useEffect(() => {
    let isMounted = true;

    const isAuthPage =
      pathname === "/auth/login" || pathname === "/auth/register";

    // На страницах входа и регистрации не проверяем авторизацию.
    if (isAuthPage) {
      setAuthChecked();
      return;
    }

    const initializeAuth = async () => {
      try {
        const user: User = await getMe();

        if (isMounted) {
          setUser(user);
        }
      } catch (error) {
        if (!isMounted) return;

        // Пользователь не авторизован.
        if (
          axios.isAxiosError(error) &&
          (error.response?.status === 401 || error.response?.status === 403)
        ) {
          clearIsAuthenticated();
          return;
        }

        // Остальные ошибки.
        console.error("Auth initialization failed:", error);
        setAuthChecked();
      }
    };

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, [pathname, setUser, setAuthChecked, clearIsAuthenticated]);

  return children;
};

export default AuthProvider;
