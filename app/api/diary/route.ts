import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import { withSessionRefresh } from "@/lib/api/withSessionRefresh";
import axios from "axios";

function createResponse(data: unknown, status: number, cookies: string[] = []) {
  const response = NextResponse.json(data, { status });

  cookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });

  return response;
}

function handleError(error: unknown, message: string) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(error.response?.data ?? { message }, {
      status: error.response?.status ?? 500,
    });
  }

  return NextResponse.json({ message }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const { searchParams } = new URL(request.url);

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) =>
        api.get("/diary", {
          params: searchParams,
          headers: { Cookie: updatedCookie },
        }),
    );

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    return handleError(error, "Failed to get diary");
  }
}

export async function POST(request: Request) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const body = await request.json();

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) =>
        api.post("/diary", body, {
          headers: { Cookie: updatedCookie },
        }),
    );

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    return handleError(error, "Failed to create diary entry");
  }
}
