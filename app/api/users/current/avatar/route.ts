import { NextResponse } from "next/server";

import { api } from "@/lib/api/api";
import { proxyApiRequest } from "@/lib/api/serverApi";

export async function PATCH(request: Request) {
  try {
    const originalFormData = await request.formData();

    return proxyApiRequest(
      request,
      (cookie) => {
        // Создаём новую FormData для каждого запроса.
        const formData = new FormData();

        originalFormData.forEach((value, key) => {
          formData.append(key, value);
        });

        return api.patch("/users/current/avatars", formData, {
          headers: { Cookie: cookie },
        });
      },
      "Failed to upload avatar",
    );
  } catch {
    return NextResponse.json(
      { message: "Invalid form data" },
      { status: 400 },
    );
  }
}
