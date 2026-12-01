import { NextRequest, NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import axios from "axios";

export async function GET(request: NextRequest) {
  const refreshToken = request.cookies.get("refreshToken")?.value;

  // Если Refresh Token отсутствует, обновлять сессию невозможно.
  if (!refreshToken) {
    const response = NextResponse.json(
      { message: "Refresh token not found" },
      { status: 401 },
    );
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
    return response;
  }

  try {
    const response = await api.get("/auth/session", {
      headers: {
        Cookie: request.headers.get("cookie") ?? "",
      },
    });

    const nextResponse = NextResponse.json(response.data, {
      status: response.status,
    });

    response.headers["set-cookie"]?.forEach((cookie) => {
      nextResponse.headers.append("Set-Cookie", cookie);
    });

    return nextResponse;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const nextResponse = NextResponse.json(
        error.response?.data ?? { message: "Session refresh failed" },
        { status: error.response?.status ?? 500 },
      );

      error.response?.headers?.["set-cookie"]?.forEach((cookie) => {
        nextResponse.headers.append("Set-Cookie", cookie);
      });

      if (error.response?.status === 401) {
        nextResponse.cookies.delete("accessToken");
        nextResponse.cookies.delete("refreshToken");
      }

      return nextResponse;
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
