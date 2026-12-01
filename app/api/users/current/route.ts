import { NextResponse } from "next/server";
import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function GET(request: Request) {
  return proxyApiRequest(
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
    return proxyApiRequest(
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
