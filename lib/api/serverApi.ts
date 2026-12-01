import "server-only";

import axios, { type AxiosResponse } from "axios";
import {
  parseCookie,
  parseSetCookie,
  stringifyCookie,
} from "cookie";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { api } from "./api";

import type {
  GetTasksParams,
  GetDiaryParams,
  GetEmotionsParams,
} from "@/types/api";

const getCookieHeader = async () => {
  const cookieStore = await cookies();

  return cookieStore.toString();
};

function getSetCookieHeaders(header: unknown): string[] {
  if (Array.isArray(header)) {
    return header.filter((cookie): cookie is string => typeof cookie === "string");
  }

  return typeof header === "string" ? [header] : [];
}

function mergeCookies(currentCookie: string, setCookies: string[]): string {
  const cookies = parseCookie(currentCookie);

  setCookies.forEach((value) => {
    const cookie = parseSetCookie(value);

    if (cookie.value) {
      cookies[cookie.name] = cookie.value;
    } else {
      delete cookies[cookie.name];
    }
  });

  return stringifyCookie(cookies);
}

const refreshRequests = new Map<string, Promise<string[]>>();

function refreshSession(cookie: string): Promise<string[]> {
  const existingRequest = refreshRequests.get(cookie);

  if (existingRequest) {
    return existingRequest;
  }

  const request = api
    .get("/auth/session", {
      headers: { Cookie: cookie },
    })
    .then(({ headers }) => {
      const setCookies = getSetCookieHeaders(headers["set-cookie"]);
      const hasNewAccessToken = setCookies.some((value) => {
        const parsedCookie = parseSetCookie(value);
        return parsedCookie.name === "accessToken" && Boolean(parsedCookie.value);
      });

      if (!hasNewAccessToken) {
        throw new Error("Session refresh did not return an accessToken cookie");
      }

      return setCookies;
    })
    .finally(() => {
      refreshRequests.delete(cookie);
    });

  refreshRequests.set(cookie, request);
  return request;
}

function appendSetCookies(response: NextResponse, setCookies: string[]) {
  setCookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });
}

function createResponse<T>(
  response: AxiosResponse<T>,
  setCookies: string[] = [],
) {
  const nextResponse =
    response.status === 204 || response.status === 205
      ? new NextResponse(null, { status: response.status })
      : NextResponse.json(response.data, { status: response.status });

  appendSetCookies(nextResponse, setCookies);
  return nextResponse;
}

function createErrorResponse(error: unknown, fallbackMessage: string) {
  const isAxiosError = axios.isAxiosError(error);
  const status = isAxiosError ? (error.response?.status ?? 500) : 500;
  const response = NextResponse.json(
    isAxiosError
      ? (error.response?.data ?? { message: fallbackMessage })
      : { message: "Internal server error" },
    { status },
  );

  if (isAxiosError && error.response) {
    appendSetCookies(
      response,
      getSetCookieHeaders(error.response.headers["set-cookie"]),
    );
  }

  if (status === 401) {
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
  }

  return response;
}

export async function proxyApiRequest<T>(
  request: Request,
  makeRequest: (cookie: string) => Promise<AxiosResponse<T>>,
  fallbackMessage: string,
) {
  const cookie = request.headers.get("cookie") ?? "";

  try {
    let response: AxiosResponse<T>;
    let setCookies: string[] = [];

    try {
      response = await makeRequest(cookie);
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        throw error;
      }

      setCookies = await refreshSession(cookie);
      response = await makeRequest(mergeCookies(cookie, setCookies));
    }

    return createResponse(response, setCookies);
  } catch (error) {
    return createErrorResponse(error, fallbackMessage);
  }
}

export const checkServerSession = async () => {
  const cookie = await getCookieHeader();

  return api.get("/auth/session", {
    headers: {
      Cookie: cookie,
    },
  });
};

export const getMe = async () => {
  const cookie = await getCookieHeader();

  const response = await api.get("/users/current", {
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getTasks = async (params?: GetTasksParams) => {
  const cookie = await getCookieHeader();

  const response = await api.get("/tasks", {
    params,
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getDiary = async (params?: GetDiaryParams) => {
  const cookie = await getCookieHeader();

  const response = await api.get("/diary", {
    params,
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getGreeting = async () => {
  const cookie = await getCookieHeader();

  const response = await api.get("/weeks/greeting", {
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getBabyWeek = async (weekNumber: number) => {
  const cookie = await getCookieHeader();

  const response = await api.get(`/weeks/${weekNumber}/baby`, {
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getMomWeek = async (weekNumber: number) => {
  const cookie = await getCookieHeader();

  const response = await api.get(`/weeks/${weekNumber}/mom`, {
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};

export const getEmotions = async (params?: GetEmotionsParams) => {
  const cookie = await getCookieHeader();

  const response = await api.get("/emotions", {
    params,
    headers: {
      Cookie: cookie,
    },
  });

  return response.data;
};
