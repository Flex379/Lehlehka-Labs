import { QueryClient } from "@tanstack/react-query";
import type { DiaryListResponse } from "@/types/diary";

export const DIARY_PARAMS = { limit: 6, sortOrder: "desc" } as const;

export const DIARY_QUERY_KEY = ["diary", DIARY_PARAMS] as const;

export const diaryQueryOptions = {
  staleTime: 5 * 60 * 1000,
} as const;

export const getNextDiaryPage = (lastPage: DiaryListResponse) =>
  lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;

export const createDiaryQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: diaryQueryOptions,
    },
  });
