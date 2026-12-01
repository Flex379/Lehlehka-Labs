import { NextResponse } from "next/server";

import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

type RouteContext = {
  params: Promise<{ noteId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { noteId } = await context.params;
    const body = await request.json();

    return sessionProxy(
      request,
      (cookie) =>
        api.patch(`/diary/${encodeURIComponent(noteId)}`, body, {
          headers: { Cookie: cookie },
        }),
      "Failed to update diary entry",
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { noteId } = await context.params;

  return sessionProxy(
    request,
    (cookie) =>
      api.delete(`/diary/${encodeURIComponent(noteId)}`, {
        headers: { Cookie: cookie },
      }),
    "Failed to delete diary entry",
  );
}
