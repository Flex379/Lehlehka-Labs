"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { useInfiniteQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { getEmotions } from "@/lib/api/clientApi";
import type { DiaryEntry } from "@/types/diary";
import styles from "./AddDiaryEntryModal.module.css";

interface EmotionApiItem {
  _id: string;
  name?: string;
  title?: string;
}

type EmotionApiResponse =
  | EmotionApiItem[]
  | {
      emotions?: EmotionApiItem[];
      tasks?: EmotionApiItem[];
      page?: number;
      totalPages?: number;
    };

interface EmotionPage {
  emotions: Array<{ _id: string; title: string }>;
  page: number;
  totalPages?: number;
}

const EMOTIONS_PAGE_SIZE = 10;
const MAX_SELECTED_EMOTIONS = 12;

export interface DiaryEntryFormValues {
  title: string;
  emotions: string[];
  description: string;
}

interface AddDiaryEntryFormProps {
  initialEntry: DiaryEntry | null;
  isSaving: boolean;
  onSubmit: (values: DiaryEntryFormValues) => Promise<void>;
}

const validationSchema = Yup.object({
  title: Yup.string().trim().required("Введіть заголовок запису."),
  emotions: Yup.array()
    .of(Yup.string().required())
    .min(1, "Оберіть щонайменше одну категорію.")
    .max(MAX_SELECTED_EMOTIONS, "Можна обрати максимум 12 категорій.")
    .required("Оберіть категорії."),
  description: Yup.string().trim().required("Введіть текст запису."),
});

export default function AddDiaryEntryForm({
  initialEntry,
  isSaving,
  onSubmit,
}: AddDiaryEntryFormProps) {
  const id = useId();
  const [isEmotionMenuOpen, setIsEmotionMenuOpen] = useState(false);
  const emotionDropdownRef = useRef<HTMLDivElement>(null);
  const emotionMenuRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const titleId = `${id}-title`;
  const emotionsId = `${id}-emotions`;
  const emotionMenuId = `${id}-emotion-menu`;
  const descriptionId = `${id}-description`;

  useEffect(() => {
    if (!isEmotionMenuOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (
        emotionDropdownRef.current &&
        !emotionDropdownRef.current.contains(event.target as Node)
      ) {
        setIsEmotionMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);

    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isEmotionMenuOpen]);

  const emotionsQuery = useInfiniteQuery({
    queryKey: ["diary", "emotions"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }): Promise<EmotionPage> => {
      const response = (await getEmotions({
        page: pageParam,
        limit: EMOTIONS_PAGE_SIZE,
      })) as EmotionApiResponse;

      const emotions = Array.isArray(response)
        ? response
        : (response.emotions ?? response.tasks ?? []);

      return {
        emotions: emotions.map(({ _id, name, title }) => ({
          _id,
          title: title ?? name ?? "",
        })),
        page: Array.isArray(response)
          ? pageParam
          : (response.page ?? pageParam),
        totalPages: Array.isArray(response) ? undefined : response.totalPages,
      };
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.totalPages !== undefined) {
        return lastPage.page < lastPage.totalPages
          ? lastPage.page + 1
          : undefined;
      }

      return lastPage.emotions.length === EMOTIONS_PAGE_SIZE
        ? lastPage.page + 1
        : undefined;
    },
    retry: false,
  });

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = emotionsQuery;

  useEffect(() => {
    const root = emotionMenuRef.current;
    const target = loadMoreRef.current;

    if (
      !isEmotionMenuOpen ||
      !root ||
      !target ||
      !hasNextPage ||
      isFetchingNextPage ||
      isFetchNextPageError
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void fetchNextPage({ cancelRefetch: false });
        }
      },
      { root, rootMargin: "0px 0px 32px 0px" },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isEmotionMenuOpen,
    isFetchNextPageError,
    isFetchingNextPage,
  ]);

  const initialValues: DiaryEntryFormValues = initialEntry
    ? {
        title: initialEntry.title,
        emotions: initialEntry.emotions.map((emotion) => emotion._id),
        description: initialEntry.description,
      }
    : { title: "", emotions: [], description: "" };

  return (
    <Formik<DiaryEntryFormValues>
      key={initialEntry?._id ?? "new-entry"}
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          await onSubmit({
            title: values.title.trim(),
            emotions: values.emotions,
            description: values.description.trim(),
          });
        } catch {
          // Ошибку сохранения обрабатывает родительский компонент.
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ errors, touched, isSubmitting, values, setFieldValue }) => {
        const isBusy = isSubmitting || isSaving;

        const emotions =
          emotionsQuery.data?.pages.flatMap((page) => page.emotions) ?? [];

        const availableEmotions = [
          ...(initialEntry?.emotions ?? []),
          ...emotions,
        ];

        const selectedEmotions = availableEmotions.filter(
          (emotion, index) =>
            values.emotions.includes(emotion._id) &&
            availableEmotions.findIndex((item) => item._id === emotion._id) ===
              index,
        );

        const handleEmotionChange = (emotionId: string, isChecked: boolean) => {
          if (isChecked && values.emotions.length >= MAX_SELECTED_EMOTIONS) {
            toast.error("Ви не можете вибрати більше 12 категорій");
            return;
          }

          const nextEmotions = isChecked
            ? [...values.emotions, emotionId]
            : values.emotions.filter((id) => id !== emotionId);

          void setFieldValue("emotions", nextEmotions);
        };

        return (
          <Form className={styles.form} noValidate>
            <div className={styles.field}>
              <label htmlFor={titleId}>Заголовок</label>

              <Field
                id={titleId}
                name="title"
                type="text"
                className={styles.input}
                placeholder="Введіть заголовок запису"
                aria-invalid={Boolean(touched.title && errors.title)}
                aria-describedby={
                  touched.title && errors.title ? `${titleId}-error` : undefined
                }
              />

              <ErrorMessage
                name="title"
                component="p"
                id={`${titleId}-error`}
                className={styles.error}
              />
            </div>

            <fieldset className={styles.fieldset}>
              <legend id={emotionsId}>Категорії</legend>

              <div className={styles.dropdown} ref={emotionDropdownRef}>
                <button
                  type="button"
                  className={styles.dropdownButton}
                  aria-expanded={isEmotionMenuOpen}
                  aria-controls={emotionMenuId}
                  aria-labelledby={emotionsId}
                  onClick={() => setIsEmotionMenuOpen((open) => !open)}
                  disabled={isBusy || emotionsQuery.isPending}
                >
                  <span className={styles.selectedEmotions}>
                    {selectedEmotions.length > 0
                      ? selectedEmotions.map((emotion) => (
                          <span
                            className={styles.selectedEmotion}
                            key={emotion._id}
                          >
                            {emotion.title}
                          </span>
                        ))
                      : emotionsQuery.isPending
                        ? "Завантаження категорій..."
                        : "Оберіть категорії"}
                  </span>

                  <svg
                    className={styles.chevron}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {isEmotionMenuOpen && emotionsQuery.data && (
                  <div
                    id={emotionMenuId}
                    className={styles.emotionMenu}
                    ref={emotionMenuRef}
                  >
                    {emotions.length ? (
                      emotions.map((emotion) => (
                        <label
                          key={emotion._id}
                          className={styles.emotionOption}
                        >
                          <input
                            type="checkbox"
                            name="emotions"
                            value={emotion._id}
                            className={styles.emotionCheckbox}
                            checked={values.emotions.includes(emotion._id)}
                            disabled={isBusy}
                            onChange={(event) =>
                              handleEmotionChange(
                                emotion._id,
                                event.target.checked,
                              )
                            }
                          />

                          <span
                            className={styles.checkboxBox}
                            aria-hidden="true"
                          >
                            <svg
                              className={styles.checkmark}
                              viewBox="0 0 18 18"
                            >
                              <path d="m4 9 3.2 3.2L14 5.5" />
                            </svg>
                          </span>

                          <span>{emotion.title}</span>
                        </label>
                      ))
                    ) : (
                      <p className={styles.hint}>Немає доступних категорій.</p>
                    )}

                    {hasNextPage && !isFetchNextPageError && (
                      <div
                        ref={loadMoreRef}
                        className={styles.loadMore}
                        aria-hidden="true"
                      />
                    )}

                    {isFetchingNextPage && (
                      <p className={styles.hint} role="status">
                        Завантаження категорій...
                      </p>
                    )}

                    {isFetchNextPageError && (
                      <button
                        type="button"
                        className={styles.loadMoreButton}
                        onClick={() =>
                          void fetchNextPage({ cancelRefetch: false })
                        }
                      >
                        Не вдалося завантажити. Спробувати ще раз
                      </button>
                    )}
                  </div>
                )}
              </div>

              {emotionsQuery.isLoadingError && (
                <p className={styles.error} role="alert">
                  Не вдалося завантажити категорії.
                </p>
              )}

              {touched.emotions && typeof errors.emotions === "string" && (
                <p className={styles.error} role="alert">
                  {errors.emotions}
                </p>
              )}
            </fieldset>

            <div className={styles.field}>
              <label htmlFor={descriptionId}>Запис</label>

              <Field
                as="textarea"
                id={descriptionId}
                name="description"
                rows={5}
                className={styles.input}
                placeholder="Запишіть, як ви себе відчуваєте"
                aria-invalid={Boolean(
                  touched.description && errors.description,
                )}
                aria-describedby={
                  touched.description && errors.description
                    ? `${descriptionId}-error`
                    : undefined
                }
              />

              <ErrorMessage
                name="description"
                component="p"
                id={`${descriptionId}-error`}
                className={styles.error}
              />
            </div>

            <div className={styles.actions}>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={
                  isBusy ||
                  emotionsQuery.isPending ||
                  emotionsQuery.isLoadingError
                }
              >
                {isBusy ? "Збереження..." : "Зберегти"}
              </button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
