"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DiaryEntryDetails from "@/components/DiaryEntryDetails/DiaryEntryDetails";
import AddDiaryEntryModal from "@/components/AddDiaryEntryModal/AddDiaryEntryModal";
import ConfirmationModal from "@/components/ConfirmationModal/ConfirmationModal";
import {
  useDeleteDiaryEntry,
  useDiaryEntries,
} from "@/components/DiaryList/useDiaryEntries";
import type { DiaryEntry } from "@/types/diary";
import styles from "./page.module.css";

export default function DiaryEntryPage() {
  const { entryId } = useParams<{ entryId: string }>();
  const { data, isLoading, isError } = useDiaryEntries();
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
  const entry = data?.diaryNotes.find((item) => item._id === entryId);

  return (
    <main className={styles.page}>
      {isLoading && <p>Завантаження...</p>}

      {!isLoading && isError && <p>Не вдалося завантажити запис.</p>}

      {!isLoading && !isError && !entry && <p>Запис не знайдено.</p>}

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
