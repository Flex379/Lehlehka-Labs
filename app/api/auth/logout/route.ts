import { api } from "@/lib/api/api";
import { sessionProxy } from "@/lib/api/sessionProxy";

export async function POST(request: Request) {
  const response = await sessionProxy(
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
