import { NextResponse } from "next/server";
import axios from "axios";

import { api } from "@/lib/api/api";
import { withSessionRefresh } from "@/lib/api/withSessionRefresh";

interface RouteContext {
  params: Promise<{ taskId: string }>;
}

function createResponse(data: unknown, status: number, cookies: string[] = []) {
  const response = NextResponse.json(data, { status });

  cookies.forEach((cookie) => {
    response.headers.append("Set-Cookie", cookie);
  });

  return response;
}

function handleError(error: unknown) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(
      error.response?.data ?? {
        message: "Failed to update task status",
      },
      { status: error.response?.status ?? 500 },
    );
  }

  return NextResponse.json(
    { message: "Internal server error" },
    { status: 500 },
  );
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { taskId } = await params;
    const body = await request.json();
    const cookie = request.headers.get("cookie") ?? "";

    const { response, setCookies } = await withSessionRefresh(
      cookie,
      (updatedCookie) =>
        api.patch(`/tasks/status/${encodeURIComponent(taskId)}`, body, {
          headers: {
            Cookie: updatedCookie,
          },
        }),
    );

    return createResponse(response.data, response.status, setCookies);
  } catch (error) {
    return handleError(error);
  }
}
