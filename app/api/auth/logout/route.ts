import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import axios from "axios";

export async function POST(request: Request) {
  try {
    const cookie = request.headers.get("cookie");

    const response = await api.post(
      "/auth/logout",
      {},
      {
        headers: {
          Cookie: cookie ?? "",
        },
      },
    );

    const nextResponse =
      response.status === 204
        ? new NextResponse(null, { status: 204 })
        : NextResponse.json(response.data, {
            status: response.status,
          });

    const setCookies = response.headers["set-cookie"];

    setCookies?.forEach((cookie) => {
      nextResponse.headers.append("Set-Cookie", cookie);
    });

    return nextResponse;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        error.response?.data ?? { message: "Logout failed" },
        { status: error.response?.status ?? 500 },
      );
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
