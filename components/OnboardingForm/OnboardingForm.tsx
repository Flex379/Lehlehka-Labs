"use client";

import { updateMe, uploadAvatar } from "@/lib/api/clientApi";
import { Field, Form, Formik, useFormikContext } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { onboardingSchema } from "./validationSchema";
import css from "./OnboardingForm.module.css";
import Image from "next/image";

type OnboardingFormValues = {
  avatar: File | null;
  babyGender: "boy" | "girl" | "unknown" | "";
  dueDate: string;
};

const initialValues: OnboardingFormValues = {
  avatar: null,
  babyGender: "",
  dueDate: "",
};

const genderOptions = [
  { value: "boy", label: "Хлопчик" },
  { value: "girl", label: "Дівчинка" },
  { value: "unknown", label: "Ще не знаю" },
] as const;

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
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleSubmit = async (values: OnboardingFormValues) => {
    try {
      await updateMe({
        ...(values.babyGender && {
          babyGender: values.babyGender,
        }),
        dueDate: values.dueDate,
      });

      if (values.avatar) {
        await uploadAvatar(values.avatar);
      }

      router.push("/");
    } catch {
      toast.error("Не вдалося зберегти дані. Спробуйте ще раз.");
    }
  };

  return (
    <section className={css.page}>
      <div className={css.card}>
        <Image
          className={css.logo}
          src="/lehlehkaLogo.svg"
          alt="Lehlehka"
          width={105}
          height={45}
        />

        <h1 className={css.title}>Давайте познайомимось ближче</h1>

        <Formik
          initialValues={initialValues}
          validationSchema={onboardingSchema}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, errors, touched }) => {
            const handleAvatarChange = (
              event: React.ChangeEvent<HTMLInputElement>,
            ) => {
              const file = event.currentTarget.files?.[0];

              if (file) {
                setFieldValue("avatar", file);
                setAvatarPreview(URL.createObjectURL(file));
              }
            };

            return (
              <Form className={css.form}>
                <div className={css.avatarWrapper}>
                  <div className={css.avatarPlaceholder}>
                    {avatarPreview ? (
                      <Image
                        src={avatarPreview}
                        alt="Попередній перегляд аватара"
                        width={164}
                        height={164}
                        className={css.avatarImage}
                        unoptimized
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
                  />

                  <label className={css.avatarButton} htmlFor="avatar">
                    Завантажити фото
                  </label>
                </div>

                <div className={css.fieldGroup}>
                  <label className={css.label}>Стать дитини</label>

                  <Field name="babyGender">{() => <GenderDropdown />}</Field>
                </div>

                <div className={css.fieldGroup}>
                  <label className={css.label} htmlFor="dueDate">
                    Запланована дата пологів
                  </label>

                  <Field
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    min={new Date().toLocaleDateString("en-CA")}
                    className={
                      touched.dueDate && errors.dueDate
                        ? css.inputError
                        : css.input
                    }
                  />

                  {touched.dueDate && errors.dueDate && (
                    <p className={css.error}>{errors.dueDate}</p>
                  )}
                </div>

                <button className={css.submitButton} type="submit">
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
