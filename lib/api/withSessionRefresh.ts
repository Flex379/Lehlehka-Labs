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

  // Access Token истёк или отсутствует.
  // Пытаемся обновить пару токенов через Refresh Token.
  const sessionResponse = await api.get("/auth/session", {
    headers: {
      Cookie: cookie,
    },
  });

  const setCookies = sessionResponse.headers["set-cookie"] ?? [];

  const hasNewAccessToken = setCookies.some((item) =>
    /^accessToken=/i.test(item),
  );

  if (!hasNewAccessToken) {
    throw new Error("Session refresh succeeded without a new accessToken");
  }

  const updatedCookie = mergeCookies(cookie, setCookies);

  // Повторяем первоначальный запрос только один раз.
  const response = await makeRequest(updatedCookie);

  return {
    response,
    setCookies,
  };
}
