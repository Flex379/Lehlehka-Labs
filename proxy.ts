import { NextRequest, NextResponse } from "next/server";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://lehlehka.b.goit.study";

const AUTH_ROUTES = ["/auth/login", "/auth/register"];

function isPublicRoute(pathname: string): boolean {
  return pathname === "/" || AUTH_ROUTES.includes(pathname);
}

function isTokenExpired(token?: string): boolean {
  if (!token) return true;

  try {
    const payload = token.split(".")[1];

    if (!payload) return true;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(atob(normalized));

    if (typeof decoded.exp !== "number") return true;

    return decoded.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return true;
  }
}

function redirectToLogin(request: NextRequest) {
  const url = new URL("/auth/login", request.url);
  url.searchParams.set("from", request.nextUrl.pathname);

  const response = NextResponse.redirect(url);

  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");

  return response;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = isPublicRoute(pathname);
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const accessIsValid = Boolean(accessToken) && !isTokenExpired(accessToken);

  // Авторизованный пользователь не должен видеть Login/Register.
  if (isAuthRoute && accessIsValid) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Действующий Access Token — пропускаем пользователя.
  if (accessIsValid) {
    return NextResponse.next();
  }

  // Нет Refresh Token.
  if (!refreshToken) {
    return isPublic ? NextResponse.next() : redirectToLogin(request);
  }

  try {
    const refreshResponse = await fetch(`${API_URL}/auth/session`, {
      method: "GET",
      headers: {
        Cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    if (!refreshResponse.ok) {
      return isPublic ? NextResponse.next() : redirectToLogin(request);
    }

    const setCookies = refreshResponse.headers.getSetCookie();

    const hasNewAccessToken = setCookies.some((cookie) =>
      /^accessToken=/i.test(cookie),
    );

    if (!hasNewAccessToken) {
      return isPublic ? NextResponse.next() : redirectToLogin(request);
    }

    const response = isAuthRoute
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();

    // Сохраняем обновлённые cookies в браузере.
    setCookies.forEach((cookie) => {
      response.headers.append("Set-Cookie", cookie);
    });

    return response;
  } catch {
    return isPublic ? NextResponse.next() : redirectToLogin(request);
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
