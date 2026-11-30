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
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );

  useEffect(() => {
    let isMounted = true;

    const isAuthPage =
      pathname === "/auth/login" || pathname === "/auth/register";

    // На страницах входа и регистрации не проверяем токены.
    if (isAuthPage) return;

    const initializeAuth = async () => {
      try {
        const user: User = await getMe();

        if (isMounted) {
          setUser(user);
        }
      } catch (error) {
        if (!isMounted) return;

        if (
          axios.isAxiosError(error) &&
          [401, 403].includes(error.response?.status ?? 0)
        ) {
          clearIsAuthenticated();
          return;
        }

        console.error("Auth initialization failed:", error);
        clearIsAuthenticated();
      }
    };

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, [pathname, setUser, clearIsAuthenticated]);

  return children;
};

export default AuthProvider;
