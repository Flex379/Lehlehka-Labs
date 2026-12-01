import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  return proxyApiRequest(
    request,
    (cookie) =>
      api.get("/emotions", {
        params: searchParams,
        headers: { Cookie: cookie },
      }),
    "Failed to get emotions",
  );
}
