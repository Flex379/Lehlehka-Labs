import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/lib/api/clientApi";
import type { User } from "@/types/api";

export const CURRENT_USER_QUERY_KEY = ["currentUser"];

export function useCurrentUser() {
  return useQuery<User>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getMe,
  });
}
