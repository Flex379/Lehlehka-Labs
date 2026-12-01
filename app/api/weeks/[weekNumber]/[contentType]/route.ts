import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

interface RouteContext {
  params: Promise<{ weekNumber: string; contentType: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  const { weekNumber, contentType } = await params;
  const week = Number(weekNumber);

  if (
    !Number.isInteger(week) ||
    week < 1 ||
    week > 42 ||
    !["baby", "mom"].includes(contentType)
  ) {
    return NextResponse.json({ message: "Invalid week request" }, { status: 400 });
  }

  return sessionProxy(
    request,
    (cookie) =>
      api.get(`/weeks/${week}/${contentType}`, {
        headers: { Cookie: cookie },
      }),
    "Failed to get week details",
  );
}
