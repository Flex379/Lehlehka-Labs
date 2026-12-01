import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

export async function GET(request: Request) {
  return sessionProxy(
    request,
    (cookie) =>
      api.get("/users/current", {
        headers: { Cookie: cookie },
      }),
    "Failed to get user",
  );
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    return sessionProxy(
      request,
      (cookie) =>
        api.patch("/users/current", body, {
          headers: { Cookie: cookie },
        }),
      "Failed to update user",
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 },
    );
  }
}
