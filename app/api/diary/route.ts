import { api } from "@/lib/api/api";
import { NextResponse } from "next/server";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  return proxyApiRequest(
    request,
    (cookie) =>
      api.get("/diary", {
        params: searchParams,
        headers: { Cookie: cookie },
      }),
    "Failed to get diary",
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    return proxyApiRequest(
      request,
      (cookie) =>
        api.post("/diary", body, {
          headers: { Cookie: cookie },
        }),
      "Failed to create diary entry",
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 },
    );
  }
}
