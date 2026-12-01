import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function POST(request: Request) {
  const response = await proxyApiRequest(
    request,
    (cookie) =>
      api.post(
        "/auth/logout",
        {},
        {
          headers: { Cookie: cookie },
        },
      ),
    "Logout failed",
  );

  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");
  return response;
}
