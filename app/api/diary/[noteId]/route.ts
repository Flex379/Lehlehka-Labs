import { NextResponse } from "next/server";
import axios from "axios";

import { api } from "@/lib/api/api";
import { withSessionRefresh } from "@/lib/api/withSessionRefresh";

type RouteContext = {
  params: Promise<{ noteId: string }>;
};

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

  return NextResponse.json(
    { message: "Internal server error" },
    { status: 500 },
  );
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const { noteId } = await context.params;
    const body = await request.json();

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) =>
        api.patch(`/diary/${encodeURIComponent(noteId)}`, body, {
          headers: {
            Cookie: updatedCookie,
          },
        }),
    );

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    return handleError(error, "Failed to update diary entry");
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const { noteId } = await context.params;

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) =>
        api.delete(`/diary/${encodeURIComponent(noteId)}`, {
          headers: {
            Cookie: updatedCookie,
          },
        }),
    );

    if (response.status === 204) {
      const nextResponse = new NextResponse(null, { status: 204 });

      setCookies.forEach((cookie) => {
        nextResponse.headers.append("Set-Cookie", cookie);
      });

      return nextResponse;
    }

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    return handleError(error, "Failed to delete diary entry");
  }
}
