import "server-only";

import axios, { type AxiosResponse } from "axios";
import { NextResponse } from "next/server";
import { withSessionRefresh } from "@/lib/api/withSessionRefresh";

function appendSetCookies(response: NextResponse, cookies: string[]) {
  cookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });
}

function createResponse<T>(
  response: AxiosResponse<T>,
  cookies: string[] = [],
) {
  const nextResponse =
    response.status === 204 || response.status === 205
      ? new NextResponse(null, { status: response.status })
      : NextResponse.json(response.data, { status: response.status });

  appendSetCookies(nextResponse, cookies);
  return nextResponse;
}

function getSetCookies(headers: {
  ["set-cookie"]?: string[] | string;
}): string[] {
  const setCookies = headers["set-cookie"];
  return Array.isArray(setCookies)
    ? setCookies
    : setCookies
      ? [setCookies]
      : [];
}

export async function sessionProxy<T>(
  request: Request,
  makeRequest: (cookie: string) => Promise<AxiosResponse<T>>,
  fallbackMessage: string,
) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const result = await withSessionRefresh(cookie, makeRequest);
    return createResponse(result.response, result.setCookies);
  } catch (error) {
    const isAxiosError = axios.isAxiosError(error);
    const status = isAxiosError ? (error.response?.status ?? 500) : 500;
    const response = NextResponse.json(
      isAxiosError
        ? (error.response?.data ?? { message: fallbackMessage })
        : { message: "Internal server error" },
      { status },
    );

    if (isAxiosError && error.response) {
      appendSetCookies(response, getSetCookies(error.response.headers));
    }

    if (status === 401) {
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
    }

    return response;
  }
}
