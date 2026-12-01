import axios, { type AxiosResponse } from "axios";

import { api } from "./api";

function mergeCookies(currentCookie: string, setCookies: string[]): string {
  const cookies = new Map<string, string>();

  currentCookie.split(";").forEach((item) => {
    const index = item.indexOf("=");

    if (index < 0) return;

    const name = item.slice(0, index).trim();
    const value = item.slice(index + 1).trim();

    if (name) cookies.set(name, value);
  });

  setCookies.forEach((item) => {
    const pair = item.split(";")[0];
    const index = pair.indexOf("=");

    if (index < 0) return;

    const name = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();

    if (name) cookies.set(name, value);
  });

  return Array.from(cookies.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

interface SessionRequestResult<T> {
  response: AxiosResponse<T>;
  setCookies: string[];
}

// Один refresh-запрос на одну и ту же пользовательскую сессию.
const refreshRequests = new Map<string, Promise<string[]>>();

function refreshSession(cookie: string): Promise<string[]> {
  const existingRequest = refreshRequests.get(cookie);

  if (existingRequest) {
    return existingRequest;
  }

  const request = api
    .get("/auth/session", {
      headers: {
        Cookie: cookie,
      },
    })
    .then((response) => {
      const header = response.headers["set-cookie"];
      const setCookies = Array.isArray(header)
        ? header
        : header
          ? [header]
          : [];

      const hasNewAccessToken = setCookies.some((item) =>
        /^accessToken=/i.test(item),
      );

      if (!hasNewAccessToken) {
        throw new Error("Session refresh succeeded without a new accessToken");
      }

      return setCookies;
    })
    .finally(() => {
      refreshRequests.delete(cookie);
    });

  refreshRequests.set(cookie, request);

  return request;
}

export async function withSessionRefresh<T>(
  cookie: string,
  makeRequest: (cookie: string) => Promise<AxiosResponse<T>>,
): Promise<SessionRequestResult<T>> {
  try {
    const response = await makeRequest(cookie);

    return {
      response,
      setCookies: [],
    };
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      throw error;
    }
  }

  const setCookies = await refreshSession(cookie);
  const updatedCookie = mergeCookies(cookie, setCookies);

  // Повторяем первоначальный запрос только один раз.
  const response = await makeRequest(updatedCookie);

  return {
    response,
    setCookies,
  };
}
