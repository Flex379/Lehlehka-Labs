"use client";

import { useEffect } from "react";
import axios from "axios";

import { getMe, getSession } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import type { User } from "@/types/user";

interface AuthProviderProps {
  children: React.ReactNode;
}

let initializationPromise: Promise<User | null> | null = null;

async function initializeAuth(): Promise<User | null> {
  try {
    return await getMe();
  } catch (error) {
    if (
      !axios.isAxiosError(error) ||
      ![401, 403].includes(error.response?.status ?? 0)
    ) {
      throw error;
    }
  }

  try {
    await getSession();
    return await getMe();
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      [401, 403].includes(error.response?.status ?? 0)
    ) {
      return null;
    }

    throw error;
  }
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  const setUser = useAuthStore((state) => state.setUser);
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );

  useEffect(() => {
    let isMounted = true;

    if (!initializationPromise) {
      initializationPromise = initializeAuth().finally(() => {
        initializationPromise = null;
      });
    }

    initializationPromise
      .then((user) => {
        if (!isMounted) return;

        if (user) {
          setUser(user);
        } else {
          clearIsAuthenticated();
        }
      })
      .catch((error) => {
        if (!isMounted) return;

        console.error("Auth initialization failed:", error);
        clearIsAuthenticated();
      });

    return () => {
      isMounted = false;
    };
  }, [setUser, clearIsAuthenticated]);

  return children;
};

export default AuthProvider;
