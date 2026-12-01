import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  return sessionProxy(
    request,
    (cookie) =>
      api.get("/emotions", {
        params: searchParams,
        headers: { Cookie: cookie },
      }),
    "Failed to get emotions",
  );
}
