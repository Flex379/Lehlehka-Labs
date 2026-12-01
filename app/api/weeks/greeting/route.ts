import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

export async function GET(request: Request) {
  return sessionProxy(
    request,
    (cookie) =>
      api.get("/weeks/greeting", {
        headers: { Cookie: cookie },
      }),
    "Failed to get pregnancy week",
  );
}
