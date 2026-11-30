import { NextResponse } from "next/server";
import axios from "axios";

import { api } from "@/lib/api/api";
import { withSessionRefresh } from "@/lib/api/withSessionRefresh";

function createResponse(data: unknown, status: number, cookies: string[] = []) {
  const response = NextResponse.json(data, { status });

  cookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });

  return response;
}

export async function PATCH(request: Request) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const originalFormData = await request.formData();

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) => {
        // Создаём новую FormData для каждого запроса.
        const formData = new FormData();

        originalFormData.forEach((value, key) => {
          formData.append(key, value);
        });

        return api.patch("/users/current/avatars", formData, {
          headers: {
            Cookie: updatedCookie,
          },
        });
      },
    );

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        error.response?.data ?? {
          message: "Failed to upload avatar",
        },
        { status: error.response?.status ?? 500 },
      );
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
