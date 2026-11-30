"use client";

import { useEffect, useRef, useState } from "react";
import DiaryEntryCard from "@/components/DiaryEntryCard/DiaryEntryCard";
import AddDiaryEntryModal from "@/components/AddDiaryEntryModal/AddDiaryEntryModal";
import type { DiaryEntry } from "@/types/diary";
import { useDiaryEntries } from "@/lib/hooks/useDiaryEntries";
import styles from "./DiaryList.module.css";

interface DiaryListProps {
  onSelectEntry?: (entry: DiaryEntry) => void;
}

export default function DiaryList({ onSelectEntry }: DiaryListProps) {
  const {
    entries,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
  } = useDiaryEntries();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const loadMoreRef = useRef<HTMLLIElement>(null);

  const hasLoadError = isError && entries.length === 0;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage || isFetching || isFetchNextPageError) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  return (
    <section className={styles.list}>
      <h2 className="sr-only">Щоденник</h2>

      <div className={styles.header}>
        <h2 className={styles.title}>Ваші записи</h2>
        <button
          type="button"
          className={styles.addButton}
          onClick={() => setIsAddModalOpen(true)}
        >
          Новий запис
          <svg width="24" height="24" aria-hidden="true">
            <use href="/icons-sprite.svg#icon-add-circle" />
          </svg>
        </button>
      </div>

      {isLoading && <p className={styles.status}>Завантаження...</p>}

      {!isLoading && hasLoadError && (
        <p className={styles.status}>Не вдалося завантажити записи.</p>
      )}

      {!isLoading && !hasLoadError && entries.length === 0 && (
        <p className={styles.status}>Наразі записи у щоденнику відсутні.</p>
      )}

      {!isLoading && entries.length > 0 && (
        <ul className={styles.items}>
          {entries.map((entry) => (
            <li key={entry._id}>
              <DiaryEntryCard entry={entry} onSelect={onSelectEntry} />
            </li>
          ))}

          {hasNextPage && (
            <li ref={loadMoreRef} className={styles.loadMore} aria-hidden="true" />
          )}

          {isFetchingNextPage && (
            <li className={styles.status}>Завантаження...</li>
          )}

          {isFetchNextPageError && (
            <li className={styles.status} role="alert">
              Не вдалося завантажити наступні записи.
            </li>
          )}
        </ul>
      )}

      {isAddModalOpen && (
        <AddDiaryEntryModal onClose={() => setIsAddModalOpen(false)} />
      )}
    </section>
  );
}
