"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { useId, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { uk } from "react-day-picker/locale";
import "react-day-picker/style.css";
import TaskLoader from "@/components/TasksReminderCard/TaskLoader";
import styles from "./AddTaskForm.module.css";

export interface TaskFormValues {
  name: string;
  date: string;
}

interface AddTaskFormProps {
  initialValues?: TaskFormValues;
  submitError?: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

function getToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatTaskDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).padStart(4, "0");
  return `${day}.${month}.${year}`;
}

function parseTaskDate(value?: string): Date | undefined {
  if (!value || !/^\d{2}\.\d{2}\.\d{4}$/.test(value)) return undefined;
  const [day, month, year] = value.split(".").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return undefined;
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : undefined;
}

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Введіть назву завдання"),
  date: Yup.string()
    .required("Введіть дату")
    .test("valid-date", "Введіть коректну дату у форматі ДД.ММ.РРРР", (value) => Boolean(parseTaskDate(value)))
    .test("not-in-past", "Дата не може бути в минулому", (value) => {
      const date = parseTaskDate(value);
      return !date || date >= getToday();
    }),
});

export default function AddTaskForm({ initialValues, onSubmit, submitError }: AddTaskFormProps) {
  const id = useId();
  const nameId = `${id}-task-name`;
  const dateId = `${id}-task-date`;
  const calendarId = `${id}-task-calendar`;
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const dateButtonRef = useRef<HTMLButtonElement>(null);

  function closeCalendar() {
    setIsCalendarOpen(false);
    dateButtonRef.current?.focus();
  }

  return (
    <Formik<TaskFormValues>
      initialValues={initialValues ?? { name: "", date: formatTaskDate(getToday()) }}
      validationSchema={validationSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          await onSubmit({ name: values.name.trim(), date: values.date });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ errors, touched, isSubmitting, values, setFieldValue, setFieldTouched }) => {
        const today = getToday();
        const selectedDate = parseTaskDate(values.date);
        const invalidDate = Boolean(touched.date && errors.date);

        return (
          <Form className={styles.form} noValidate>
            <div className={styles.field}>
              <label htmlFor={nameId}>Назва завдання</label>
              <Field
                id={nameId}
                name="name"
                type="text"
                placeholder="Прийняти вітаміни"
                className={styles.input}
                aria-invalid={Boolean(touched.name && errors.name)}
                aria-describedby={touched.name && errors.name ? `${nameId}-error` : undefined}
              />
              <ErrorMessage name="name" component="p" id={`${nameId}-error`} className={styles.error} />
            </div>
            <div className={styles.field}>
              <label htmlFor={dateId}>Дата</label>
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
                  className={`${styles.input} ${styles.dateTrigger}`}
                  aria-expanded={isCalendarOpen}
                  aria-controls={isCalendarOpen ? calendarId : undefined}
                  aria-invalid={invalidDate}
                  aria-describedby={invalidDate ? `${dateId}-error` : undefined}
                  aria-label={`Дата: ${values.date || "обрати дату"}`}
                  disabled={isSubmitting}
                  onClick={() => setIsCalendarOpen((open) => !open)}
                >
                  <span>{values.date || "ДД.ММ.РРРР"}</span>
                  <svg width="24" height="24" aria-hidden="true" focusable="false">
                    <use href="/icons-sprite.svg#icon-calendar-today" />
                  </svg>
                </button>
                {isCalendarOpen && (
                  <div id={calendarId} className={styles.calendarPanel} aria-label="Вибір дати">
                    <DayPicker
                      className={styles.calendar}
                      mode="single"
                      required
                      locale={uk}
                      weekStartsOn={1}
                      today={today}
                      selected={selectedDate}
                      defaultMonth={selectedDate && selectedDate >= today ? selectedDate : today}
                      startMonth={new Date(today.getFullYear(), today.getMonth(), 1)}
                      disabled={isSubmitting ? true : { before: today }}
                      onSelect={(date) => {
                        if (!date || date < getToday()) return;
                        void setFieldTouched("date", true, false);
                        void setFieldValue("date", formatTaskDate(date), true);
                        closeCalendar();
                      }}
                    />
                  </div>
                )}
              </div>
              <ErrorMessage name="date" component="p" id={`${dateId}-error`} className={styles.error} />
            </div>
            {submitError && <p role="alert" className={styles.error}>{submitError}</p>}
            <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
              {isSubmitting ? <TaskLoader /> : "Зберегти"}
            </button>
          </Form>
        );
      }}
    </Formik>
  );
}
