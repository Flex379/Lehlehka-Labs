"use client";

import { useState, useId, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { DayPicker } from "react-day-picker";
import { uk } from "react-day-picker/locale";
import "react-day-picker/style.css";

import { updateMe } from "@/lib/api/clientApi";
import { journeyQueryKeys } from "@/lib/queries/journey";
import { useAuthStore } from "@/lib/store/authStore";

import type { UpdateMeRequest } from "@/types/api";
import type { User } from "@/types/user";

import { validationSchema } from "./validationSchema";
import styles from "./ProfileEditForm.module.css";

type ProfileFormValues = {
  name: string;
  email: string;
  babyGender: "boy" | "girl" | "unknown" | "";
  dueDate: string;
};

type ProfileEditFormProps = {
  user: User;
};

type GenderDropdownProps = {
  values: ProfileFormValues;
  setFieldValue: (field: string, value: unknown) => void;
  setFieldTouched: (field: string, touched?: boolean) => void;
};

const genderOptions = [
  { value: "boy", label: "Хлопчик" },
  { value: "girl", label: "Дівчинка" },
  { value: "unknown", label: "Ще не знаю" },
] as const;

function getToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDateForInput(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).padStart(4, "0");

  return `${year}-${month}-${day}`;
}

function formatDateForDisplay(value: string): string {
  if (!value) return "";

  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return "";

  return `${day}.${month}.${year}`;
}

function parseProfileDate(value?: string): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return date;
}

const getInitialValues = (user: User): ProfileFormValues => ({
  name: user.name ?? "",
  email: user.email ?? "",
  babyGender: user.babyGender ?? "",
  dueDate: user.dueDate ? user.dueDate.slice(0, 10) : "",
});

function GenderDropdown({
  values,
  setFieldValue,
  setFieldTouched,
}: GenderDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = genderOptions.find(
    (option) => option.value === values.babyGender,
  );

  const handleSelect = (value: ProfileFormValues["babyGender"]) => {
    setFieldValue("babyGender", value);
    setFieldTouched("babyGender", true);
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown}>
      <button
        type="button"
        className={`${styles.dropdownTrigger} ${
          isOpen ? styles.dropdownTriggerOpen : ""
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span>{selectedOption?.label ?? "Оберіть стать"}</span>

        <span
          className={`${styles.dropdownArrow} ${
            isOpen ? styles.dropdownArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && (
        <ul className={styles.dropdownList} role="listbox">
          {genderOptions.map((option) => (
            <li key={option.value} role="none">
              <button
                type="button"
                role="option"
                aria-selected={values.babyGender === option.value}
                className={`${styles.dropdownOption} ${
                  values.babyGender === option.value
                    ? styles.dropdownOptionSelected
                    : ""
                }`}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ProfileEditForm({ user }: ProfileEditFormProps) {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const id = useId();
  const dateId = `${id}-due-date`;
  const calendarId = `${id}-calendar`;

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const dateButtonRef = useRef<HTMLButtonElement>(null);

  const updateUserMutation = useMutation({
    mutationFn: (data: UpdateMeRequest) => updateMe(data),
    onSuccess: async (updatedUser: User) => {
      setUser(updatedUser);
      await queryClient.invalidateQueries({
        queryKey: journeyQueryKeys.greeting,
      });
    },
  });

  const formik = useFormik<ProfileFormValues>({
    initialValues: getInitialValues(user),
    enableReinitialize: true,
    validationSchema,
    validateOnBlur: true,
    validateOnChange: true,

    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: UpdateMeRequest = {
          name: values.name.trim(),
          dueDate: values.dueDate,
          babyGender: values.babyGender,
        };

        await updateUserMutation.mutateAsync(payload);
        resetForm({ values });
      } catch {
        // Помилка запиту обробляється нижче через isError.
      } finally {
        setSubmitting(false);
      }
    },
  });

  const today = getToday();
  const selectedDate = parseProfileDate(formik.values.dueDate);

  const closeCalendar = () => {
    setIsCalendarOpen(false);
    dateButtonRef.current?.focus();
  };

  const handleCancel = () => {
    formik.resetForm();
    setIsCalendarOpen(false);
  };

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="name">
            Ім&apos;я
          </label>

          <input
            id="name"
            name="name"
            type="text"
            className={styles.input}
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

          {formik.touched.name && formik.errors.name && (
            <p className={styles.error}>{formik.errors.name}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            className={styles.input}
            value={formik.values.email}
            disabled
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Стать дитини</label>

          <GenderDropdown
            values={formik.values}
            setFieldValue={formik.setFieldValue}
            setFieldTouched={formik.setFieldTouched}
          />

          {formik.touched.babyGender && formik.errors.babyGender && (
            <p className={styles.error}>{formik.errors.babyGender}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={dateId}>
            Планова дата пологів
          </label>

          <div
            className={styles.datePicker}
            onKeyDown={(event) => {
              if (isCalendarOpen && event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeCalendar();
              }
            }}
          >
            <button
              ref={dateButtonRef}
              id={dateId}
              type="button"
              className={`${styles.dateInput} ${styles.dateTrigger}`}
              aria-expanded={isCalendarOpen}
              aria-controls={isCalendarOpen ? calendarId : undefined}
              aria-label={`Планова дата пологів: ${
                formatDateForDisplay(formik.values.dueDate) || "обрати дату"
              }`}
              disabled={formik.isSubmitting}
              onClick={() => setIsCalendarOpen((open) => !open)}
            >
              <span>
                {formatDateForDisplay(formik.values.dueDate) || "ДД.ММ.РРРР"}
              </span>

              <svg width="24" height="24" aria-hidden="true">
                <use href="/icons-sprite.svg#icon-calendar-today" />
              </svg>
            </button>

            {isCalendarOpen && (
              <div
                id={calendarId}
                className={styles.calendarPanel}
                aria-label="Вибір дати"
              >
                <DayPicker
                  className={styles.calendar}
                  mode="single"
                  locale={uk}
                  weekStartsOn={1}
                  today={today}
                  selected={selectedDate}
                  defaultMonth={
                    selectedDate && selectedDate >= today ? selectedDate : today
                  }
                  startMonth={
                    new Date(today.getFullYear(), today.getMonth(), 1)
                  }
                  disabled={formik.isSubmitting ? true : { before: today }}
                  onSelect={(date) => {
                    if (!date || date < getToday()) return;

                    void formik.setFieldTouched("dueDate", true, false);
                    void formik.setFieldValue(
                      "dueDate",
                      formatDateForInput(date),
                      true,
                    );

                    closeCalendar();
                  }}
                />
              </div>
            )}
          </div>

          {formik.touched.dueDate && formik.errors.dueDate && (
            <p className={styles.error}>{formik.errors.dueDate}</p>
          )}
        </div>
      </div>

      {updateUserMutation.isError && (
        <p className={styles.error} role="alert">
          Не вдалося зберегти зміни. Спробуйте ще раз.
        </p>
      )}

      {updateUserMutation.isSuccess && !formik.dirty && (
        <p className={styles.success} role="status">
          Зміни успішно збережено.
        </p>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={handleCancel}
          disabled={formik.isSubmitting || !formik.dirty}
        >
          Відмінити зміни
        </button>

        <button
          type="submit"
          className={styles.saveButton}
          disabled={formik.isSubmitting || !formik.dirty}
        >
          {formik.isSubmitting ? "Збереження..." : "Зберегти зміни"}
        </button>
      </div>
    </form>
  );
}
