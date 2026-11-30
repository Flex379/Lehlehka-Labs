import { NextRequest, NextResponse } from "next/server";
import { api } from "@/lib/api/api";

const privateRoutes = ["/journey", "/diary", "/profile"];

const authRoutes = ["/auth/login", "/auth/register"];

function matchesRoute(pathname: string, route: string): boolean {
  return (
    pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
  );
}

function isPrivateRoute(pathname: string): boolean {
  return privateRoutes.some((route) => matchesRoute(pathname, route));
}

function isAuthRoute(pathname: string): boolean {
  return authRoutes.some((route) => matchesRoute(pathname, route));
}

function isTokenExpired(token?: string): boolean {
  if (!token) return true;

  try {
    const payload = token.split(".")[1];

    if (!payload) return true;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");

    const decoded = JSON.parse(atob(padded));

    if (typeof decoded.exp !== "number") return true;

    return decoded.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return true;
  }
}

function updateCookieHeader(
  currentCookies: string,
  setCookies: string[],
): string {
  const cookies = new Map<string, string>();

  currentCookies.split(";").forEach((item) => {
    const separator = item.indexOf("=");

    if (separator === -1) return;

    const name = item.slice(0, separator).trim();
    const value = item.slice(separator + 1).trim();

    if (name) cookies.set(name, value);
  });

  setCookies.forEach((item) => {
    const pair = item.split(";")[0];
    const separator = pair.indexOf("=");

    if (separator === -1) return;

    const name = pair.slice(0, separator).trim();
    const value = pair.slice(separator + 1).trim();

    if (name) cookies.set(name, value);
  });

  return Array.from(cookies.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

function clearAuthCookies(response: NextResponse) {
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");

  return response;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPrivate = isPrivateRoute(pathname);
  const isAuth = isAuthRoute(pathname);

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  let isAuthenticated = Boolean(accessToken && !isTokenExpired(accessToken));

  let refreshedCookies: string[] = [];
  let shouldClearCookies = false;

  // Access Token отсутствует или истёк — пробуем обновить сессию.
  if (!isAuthenticated && refreshToken) {
    try {
      const sessionResponse = await api.get("/auth/session", {
        headers: {
          Cookie: request.headers.get("cookie") ?? "",
        },
      });

      refreshedCookies = sessionResponse.headers["set-cookie"] ?? [];

      const hasNewAccessToken = refreshedCookies.some((cookie) =>
        /^accessToken=/i.test(cookie),
      );

      if (sessionResponse.status === 200 && hasNewAccessToken) {
        isAuthenticated = true;
      } else {
        shouldClearCookies = true;
      }
    } catch (error) {
      console.error("Proxy session refresh failed:", {
        status: (error as { response?: { status?: number } })?.response?.status,
      });

      const status = (error as { response?: { status?: number } })?.response
        ?.status;

      if (status === 401 || status === 403) {
        shouldClearCookies = true;
      }
    }
  }

  if (!accessToken && !refreshToken) {
    shouldClearCookies = false;
  }

  let response: NextResponse;

  if (isPrivate && !isAuthenticated) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", pathname);

    response = NextResponse.redirect(loginUrl);
  } else if (isAuth && isAuthenticated) {
    response = NextResponse.redirect(new URL("/", request.url));
  } else {
    if (refreshedCookies.length > 0) {
      const requestHeaders = new Headers(request.headers);

      requestHeaders.set(
        "Cookie",
        updateCookieHeader(
          request.headers.get("cookie") ?? "",
          refreshedCookies,
        ),
      );

      response = NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } else {
      response = NextResponse.next();
    }
  }

  refreshedCookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });

  if (shouldClearCookies) {
    clearAuthCookies(response);
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/auth/:path*",
    "/journey/:path*",
    "/diary/:path*",
    "/profile/:path*",
  ],
};
