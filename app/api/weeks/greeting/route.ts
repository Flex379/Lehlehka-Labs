import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function GET(request: Request) {
  return proxyApiRequest(
    request,
    (cookie) =>
      api.get("/weeks/greeting", {
        headers: { Cookie: cookie },
      }),
    "Failed to get pregnancy week",
  );
}
