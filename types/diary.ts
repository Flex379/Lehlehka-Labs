export interface DiaryEmotion {
  _id: string;
  title: string;
}

export interface DiaryEntry {
  _id: string;
  title: string;
  date: string;
  description: string;
  emotions: DiaryEmotion[];
}

export interface DiaryListResponse {
  diaryNotes: DiaryEntry[];
  totalCount: number;
  totalPages: number;
  page: number;
}
