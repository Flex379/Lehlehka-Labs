import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  return proxyApiRequest(
    request,
    (cookie) =>
      api.get("/tasks", {
        params: Object.fromEntries(searchParams.entries()),
        headers: { Cookie: cookie },
      }),
    "Failed to get tasks",
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    return proxyApiRequest(
      request,
      (cookie) =>
        api.post("/tasks", body, {
          headers: { Cookie: cookie },
        }),
      "Failed to create task",
    );
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }
}
