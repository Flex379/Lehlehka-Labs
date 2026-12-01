"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DiaryEntryDetails from "@/components/DiaryEntryDetails/DiaryEntryDetails";
import AddDiaryEntryModal from "@/components/AddDiaryEntryModal/AddDiaryEntryModal";
import ConfirmationModal from "@/components/ConfirmationModal/ConfirmationModal";
import {
  useDeleteDiaryEntry,
  useDiaryEntries,
} from "@/lib/hooks/useDiaryEntries";
import type { DiaryEntry } from "@/types/diary";
import styles from "./page.module.css";

interface DiaryEntryPageClientProps {
  entryId: string;
}

export default function DiaryEntryPageClient({
  entryId,
}: DiaryEntryPageClientProps) {
  const {
    entries,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useDiaryEntries();
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<DiaryEntry | null>(null);
  const router = useRouter();

  const deleteMutation = useDeleteDiaryEntry();

  const handleConfirmDelete = () => {
    if (!deletingEntry || deleteMutation.isPending) return;

    deleteMutation.mutate(deletingEntry._id, {
      onSuccess: () => {
        setDeletingEntry(null);
        router.push("/diary");
      },
    });
  };
  const entry = entries.find((item) => item._id === entryId);
  const isSearching = !entry && !isError && (isLoading || Boolean(hasNextPage));

  useEffect(() => {
    if (!entry && hasNextPage && !isFetchingNextPage && !isError) {
      void fetchNextPage();
    }
  }, [entry, hasNextPage, isFetchingNextPage, isError, fetchNextPage]);

  return (
    <main className={styles.page}>
      {isSearching && <p>Завантаження...</p>}

      {!entry && isError && <p>Не вдалося завантажити запис.</p>}

      {!entry && !isSearching && !isError && <p>Запис не знайдено.</p>}

      {entry && (
        <DiaryEntryDetails
          entry={entry}
          onEdit={setEditingEntry}
          onDelete={setDeletingEntry}
        />
      )}

      {editingEntry && (
        <AddDiaryEntryModal
          initialEntry={editingEntry}
          onClose={() => setEditingEntry(null)}
        />
      )}

      {deletingEntry && (
        <ConfirmationModal
          title={`Видалити запис «${deletingEntry.title}»?`}
          confirmButtonText="Видалити"
          cancelButtonText="Скасувати"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingEntry(null)}
        />
      )}
    </main>
  );
}
