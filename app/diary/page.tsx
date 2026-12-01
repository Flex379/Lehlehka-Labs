import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getDiary } from "@/lib/api/serverApi";
import {
  createDiaryQueryClient,
  DIARY_PARAMS,
  DIARY_QUERY_KEY,
  getNextDiaryPage,
} from "@/lib/queries/diary";
import type { DiaryListResponse } from "@/types/diary";
import DiaryPageClient from "./DiaryPageClient";

export default async function DiaryPage() {
  const queryClient = createDiaryQueryClient();

  await queryClient
    .infiniteQuery({
      queryKey: DIARY_QUERY_KEY,
      initialPageParam: 1,
      queryFn: ({ pageParam }): Promise<DiaryListResponse> =>
        getDiary({ ...DIARY_PARAMS, page: pageParam }),
      getNextPageParam: getNextDiaryPage,
    })
    .catch(() => undefined);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DiaryPageClient />
    </HydrationBoundary>
  );
}
