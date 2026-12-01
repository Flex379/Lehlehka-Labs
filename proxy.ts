import axios from "axios";
import { parseSetCookie, type SetCookie } from "cookie";
import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "./lib/api/serverApi";

const privateRoutes = ["/journey", "/diary", "/profile"];
const publicRoutes = ["/auth/login", "/auth/register"];

function matchesRoute(pathname: string, route: string): boolean {
  return (
    pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
  );
}

function hasValue(cookie: SetCookie): cookie is SetCookie & { value: string } {
  return Boolean(cookie.value);
}

function getSetCookies(header: string[] | string | undefined) {
  const values = Array.isArray(header) ? header : header ? [header] : [];
  return values.map((value) => parseSetCookie(value)).filter(hasValue);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieStore = request.cookies;
  const hasAccessToken = Boolean(cookieStore.get("accessToken")?.value);
  const hasRefreshToken = Boolean(cookieStore.get("refreshToken")?.value);
  const isPublicRoute = publicRoutes.some((route) =>
    matchesRoute(pathname, route),
  );
  const isPrivateRoute = privateRoutes.some((route) =>
    matchesRoute(pathname, route),
  );

  let refreshedCookies: ReturnType<typeof getSetCookies> = [];

  if (!hasAccessToken && hasRefreshToken) {
    try {
      const sessionResponse = await checkServerSession();
      const setCookieHeader = sessionResponse.headers["set-cookie"];
      const parsedCookies = getSetCookies(setCookieHeader);
      const hasNewAccessToken = parsedCookies.some(
        ({ name }) => name === "accessToken",
      );

      if (!hasNewAccessToken) {
        throw new Error("Session refresh did not return an accessToken cookie");
      }

      refreshedCookies = parsedCookies;

      for (const cookie of refreshedCookies) {
        cookieStore.set(cookie.name, cookie.value);
      }
    } catch (error) {
      console.error("Не вдалося оновити сесію в proxy:", {
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
      });
    }
  }

  const isAuthenticated =
    hasAccessToken ||
    refreshedCookies.some(({ name }) => name === "accessToken");
  let response: NextResponse;

  if (isPrivateRoute && !isAuthenticated) {
    response = NextResponse.redirect(new URL("/auth/login", request.url));
  } else if (isPublicRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL("/", request.url));
  } else {
    if (refreshedCookies.length) {
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set("Cookie", cookieStore.toString());
      response = NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } else {
      response = NextResponse.next();
    }
  }

  for (const cookie of refreshedCookies) {
    response.cookies.set(cookie);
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
