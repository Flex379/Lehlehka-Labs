import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { deleteDiaryEntry, getDiary } from "@/lib/api/clientApi";
import type { DiaryListResponse } from "@/types/diary";
import toast from "react-hot-toast";

const DIARY_PARAMS = { limit: 6, sortOrder: "desc" } as const;

export const DIARY_QUERY_KEY = ["diary", DIARY_PARAMS];

export function useDiaryEntries() {
  const query = useInfiniteQuery({
    queryKey: DIARY_QUERY_KEY,
    initialPageParam: 1,
    queryFn: ({ pageParam }): Promise<DiaryListResponse> =>
      getDiary({ ...DIARY_PARAMS, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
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
