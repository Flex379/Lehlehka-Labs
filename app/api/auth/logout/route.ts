import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import axios from "axios";

function clearAuthCookies(response: NextResponse) {
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");

  return response;
}

export async function POST(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";

  try {
    const backendResponse = await api.post(
      "/auth/logout",
      {},
      {
        headers: {
          Cookie: cookie,
        },
      },
    );

    const response =
      backendResponse.status === 204
        ? new NextResponse(null, { status: 204 })
        : NextResponse.json(backendResponse.data, {
            status: backendResponse.status,
          });

    backendResponse.headers["set-cookie"]?.forEach((item) => {
      response.headers.append("Set-Cookie", item);
    });

    return clearAuthCookies(response);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // Если Access Token уже отсутствует,
      // завершаем локальный выход без ошибки для клиента.
      if (error.response?.status === 401) {
        return clearAuthCookies(new NextResponse(null, { status: 204 }));
      }

      const response = NextResponse.json(
        error.response?.data ?? { message: "Logout failed" },
        { status: error.response?.status ?? 500 },
      );

      error.response?.headers?.["set-cookie"]?.forEach((item) => {
        response.headers.append("Set-Cookie", item);
      });

      return clearAuthCookies(response);
    }

    return clearAuthCookies(
      NextResponse.json({ message: "Internal server error" }, { status: 500 }),
    );
  }
}
