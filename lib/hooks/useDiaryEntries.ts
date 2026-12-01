import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { deleteDiaryEntry, getDiary } from "@/lib/api/clientApi";
import {
  DIARY_PARAMS,
  DIARY_QUERY_KEY,
  diaryQueryOptions,
  getNextDiaryPage,
} from "@/lib/queries/diary";
import type { DiaryListResponse } from "@/types/diary";
import toast from "react-hot-toast";

export function useDiaryEntries() {
  const query = useInfiniteQuery({
    ...diaryQueryOptions,
    queryKey: DIARY_QUERY_KEY,
    initialPageParam: 1,
    queryFn: ({ pageParam }): Promise<DiaryListResponse> =>
      getDiary({ ...DIARY_PARAMS, page: pageParam }),
    getNextPageParam: getNextDiaryPage,
  });

  const entries = query.data?.pages.flatMap((page) => page.diaryNotes) ?? [];

  return { ...query, entries };
}

export function useDeleteDiaryEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entryId: string) => deleteDiaryEntry(entryId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["diary"] });
      toast.success("Запис видалено.");
    },
    onError: () => {
      toast.error("Не вдалося видалити запис. Спробуйте ще раз.");
    },
  });
}
