import { api } from "@/lib/api/api";
import { NextResponse } from "next/server";
import { proxyApiRequest } from "@/lib/api/serverApi";

interface RouteContext {
  params: Promise<{ taskId: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { taskId } = await params;
    const body = await request.json();

    return proxyApiRequest(
      request,
      (cookie) =>
        api.patch(`/tasks/status/${encodeURIComponent(taskId)}`, body, {
          headers: { Cookie: cookie },
        }),
      "Failed to update task status",
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 },
    );
  }
}
