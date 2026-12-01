import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getDiary } from "@/lib/api/serverApi";
import {
  createDiaryQueryClient,
  DIARY_PARAMS,
  DIARY_QUERY_KEY,
  getNextDiaryPage,
} from "@/lib/queries/diary";
import type { DiaryListResponse } from "@/types/diary";
import DiaryEntryPageClient from "./DiaryEntryPageClient";

interface DiaryEntryPageProps {
  params: Promise<{ entryId: string }>;
}

export default async function DiaryEntryPage({ params }: DiaryEntryPageProps) {
  const { entryId } = await params;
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
      <DiaryEntryPageClient entryId={entryId} />
    </HydrationBoundary>
  );
}
