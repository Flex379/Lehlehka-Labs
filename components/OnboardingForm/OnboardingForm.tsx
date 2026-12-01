"use client";

import { updateMe, uploadAvatar } from "@/lib/api/clientApi";
import { Field, Form, Formik, useFormikContext } from "formik";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { uk } from "react-day-picker/locale";
import "react-day-picker/style.css";
import toast from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";

import { onboardingSchema } from "./validationSchema";
import { useAuthStore } from "@/lib/store/authStore";
import type { User } from "@/types/user";
import css from "./OnboardingForm.module.css";

type OnboardingFormValues = {
  avatar: File | null;
  babyGender: "boy" | "girl" | "unknown" | "";
  dueDate: string;
};

function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const initialValues: OnboardingFormValues = {
  avatar: null,
  babyGender: "",
  dueDate: getTodayDate(),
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

function parseDate(value?: string): Date | undefined {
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

function GenderDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { values, setFieldValue } = useFormikContext<OnboardingFormValues>();

  const selectedOption = genderOptions.find(
    (option) => option.value === values.babyGender,
  );

  const handleSelect = (value: OnboardingFormValues["babyGender"]) => {
    setFieldValue("babyGender", value);
    setIsOpen(false);
  };

  return (
    <div className={css.dropdown}>
      <button
        type="button"
        className={`${css.dropdownTrigger} ${
          isOpen ? css.dropdownTriggerOpen : ""
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span>{selectedOption?.label ?? "Оберіть стать"}</span>

        <span
          className={`${css.dropdownArrow} ${
            isOpen ? css.dropdownArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && (
        <ul className={css.dropdownList} role="listbox">
          {genderOptions.map((option) => (
            <li key={option.value} role="none">
              <button
                type="button"
                role="option"
                aria-selected={values.babyGender === option.value}
                className={`${css.dropdownOption} ${
                  values.babyGender === option.value
                    ? css.dropdownOptionSelected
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

export default function OnboardingForm() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const displayedAvatar = avatarPreview || user?.avatarUrl || null;
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const id = useId();
  const dateId = `${id}-due-date`;
  const calendarId = `${id}-calendar`;
  const dateButtonRef = useRef<HTMLButtonElement>(null);

  const handleSubmit = async (values: OnboardingFormValues) => {
    try {
      const updatedUser: User = await updateMe({
        ...(values.babyGender && {
          babyGender: values.babyGender,
        }),
        dueDate: values.dueDate,
      });
      setUser(updatedUser);
      router.push("/");
    } catch {
      toast.error("Не вдалося зберегти дані. Спробуйте ще раз.");
    }
  };

  const closeCalendar = () => {
    setIsCalendarOpen(false);
    dateButtonRef.current?.focus();
  };

  return (
    <section className={css.page}>
      <div className={css.card}>
        <Link href="/" className={css.logo}>
          <Image
            src="/lehlehkaLogo.svg"
            alt="Lehlehka"
            width={105}
            height={45}
            loading="eager"
          />
        </Link>

        <h1 className={css.title}>Давайте познайомимось ближче</h1>

        <Formik
          initialValues={initialValues}
          validationSchema={onboardingSchema}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, setFieldTouched, errors, touched, values }) => {
            const today = getToday();
            const selectedDate = parseDate(values.dueDate);

            const handleAvatarChange = async (
              event: React.ChangeEvent<HTMLInputElement>,
            ) => {
              const input = event.currentTarget;
              const file = input.files?.[0];

              if (!file) return;

              const previewUrl = URL.createObjectURL(file);
              setAvatarPreview(previewUrl);
              setIsAvatarUploading(true);

              try {
                const data: { avatarUrl: string } = await uploadAvatar(file);
                if (user) setUser({ ...user, avatarUrl: data.avatarUrl });
                setAvatarPreview(data.avatarUrl);
                await setFieldValue("avatar", file);
                toast.success("Фото успішно завантажено.");
              } catch {
                URL.revokeObjectURL(previewUrl);
                setAvatarPreview(null);
                await setFieldValue("avatar", null);
                input.value = "";
                toast.error("Не вдалося завантажити фото. Спробуйте ще раз.");
              } finally {
                setIsAvatarUploading(false);
              }
            };

            return (
              <Form className={css.form}>
                <div className={css.avatarWrapper}>
                  <div className={css.avatarPlaceholder}>
                    {displayedAvatar ? (
                      <Image
                        src={displayedAvatar}
                        alt="Попередній перегляд аватара"
                        width={164}
                        height={164}
                        className={css.avatarImage}
                        unoptimized={displayedAvatar.startsWith("blob:")}
                      />
                    ) : (
                      <svg
                        className={css.avatarIcon}
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    )}
                  </div>

                  <input
                    className={css.avatarInput}
                    id="avatar"
                    type="file"
                    name="avatar"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    disabled={isAvatarUploading}
                  />

                  <label
                    className={css.avatarButton}
                    htmlFor="avatar"
                    aria-disabled={isAvatarUploading}
                  >
                    {isAvatarUploading ? "Завантаження..." : "Завантажити фото"}
                  </label>
                </div>

                <div className={css.fieldGroup}>
                  <label className={css.label}>Стать дитини</label>

                  <Field name="babyGender">{() => <GenderDropdown />}</Field>
                </div>

                <div className={css.fieldGroup}>
                  <label className={css.label} htmlFor={dateId}>
                    Запланована дата пологів
                  </label>

                  <div
                    className={css.datePicker}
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
                      className={`${css.input} ${css.dateTrigger}`}
                      aria-expanded={isCalendarOpen}
                      aria-controls={isCalendarOpen ? calendarId : undefined}
                      aria-label={`Запланована дата пологів: ${
                        formatDateForDisplay(values.dueDate) || "обрати дату"
                      }`}
                      onClick={() => setIsCalendarOpen((open) => !open)}
                    >
                      <span>
                        {formatDateForDisplay(values.dueDate) || "ДД.ММ.РРРР"}
                      </span>

                      <svg
                        width="24"
                        height="24"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <use href="/icons-sprite.svg#icon-calendar-today" />
                      </svg>
                    </button>

                    {isCalendarOpen && (
                      <div
                        id={calendarId}
                        className={css.calendarPanel}
                        aria-label="Вибір дати"
                      >
                        <DayPicker
                          className={css.calendar}
                          mode="single"
                          locale={uk}
                          weekStartsOn={1}
                          today={today}
                          selected={selectedDate}
                          defaultMonth={
                            selectedDate && selectedDate >= today
                              ? selectedDate
                              : today
                          }
                          startMonth={
                            new Date(today.getFullYear(), today.getMonth(), 1)
                          }
                          disabled={{ before: today }}
                          onSelect={(date) => {
                            if (!date || date < getToday()) return;

                            void setFieldTouched("dueDate", true, false);
                            void setFieldValue(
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

                  {touched.dueDate && errors.dueDate && (
                    <p className={css.error}>{errors.dueDate}</p>
                  )}
                </div>

                <button
                  className={css.submitButton}
                  type="submit"
                  disabled={isAvatarUploading}
                >
                  Зберегти
                </button>
              </Form>
            );
          }}
        </Formik>
      </div>

      <div className={css.imagePanel}>
        <Image
          src="/onbordingimg.png"
          alt="Ілюстрація паростка"
          fill
          priority
          sizes="50vw"
          className={css.onboardingImage}
        />
      </div>
    </section>
  );
}
