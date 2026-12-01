"use client";

import { useState } from "react";
import GreetingBlock from "@/components/GreetingBlock/GreetingBlock";
import DiaryList from "@/components/DiaryList/DiaryList";
import DiaryEntryDetails from "@/components/DiaryEntryDetails/DiaryEntryDetails";
import AddDiaryEntryModal from "@/components/AddDiaryEntryModal/AddDiaryEntryModal";
import {
  useDeleteDiaryEntry,
  useDiaryEntries,
} from "@/lib/hooks/useDiaryEntries";
import type { DiaryEntry } from "@/types/diary";
import styles from "./page.module.css";
import ConfirmationModal from "@/components/ConfirmationModal/ConfirmationModal";
import { useAuthStore } from "@/lib/store/authStore";

export default function DiaryPageClient() {
  const user = useAuthStore((state) => state.user);
  const { entries, isLoading, isError } = useDiaryEntries();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<DiaryEntry | null>(null);

  const hasLoadError = isError && entries.length === 0;
  const selectedEntry =
    entries.find((entry) => entry._id === selectedId) ?? entries[0] ?? null;

  const deleteMutation = useDeleteDiaryEntry();

  const handleDelete = (entry: DiaryEntry) => {
    setDeletingEntry(entry);
  };

  const handleConfirmDelete = () => {
    if (!deletingEntry || deleteMutation.isPending) return;

    deleteMutation.mutate(deletingEntry._id, {
      onSuccess: () => {
        setDeletingEntry(null);
        setSelectedId(null);
      },
    });
  };
  return (
    <main className={styles.page}>
      <GreetingBlock greeting={user ? `Вітаємо, ${user.name}!` : "Вітаємо!"} />

      <div className={styles.content}>
        <div className={styles.listColumn}>
          <DiaryList onSelectEntry={(entry) => setSelectedId(entry._id)} />
        </div>

        {!isLoading && !hasLoadError && (
          <div className={styles.detailsColumn}>
            <DiaryEntryDetails
              entry={selectedEntry}
              onEdit={setEditingEntry}
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>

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
