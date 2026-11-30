"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";

import { updateMe } from "@/lib/api/clientApi";
import { CURRENT_USER_QUERY_KEY } from "@/lib/hooks/useCurrentUser";
import { journeyQueryKeys } from "@/lib/queries/journey";

import type { UpdateMeRequest, User } from "@/types/api";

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

const getInitialValues = (user: User): ProfileFormValues => ({
  name: user.name ?? "",
  email: user.email ?? "",
  babyGender: user.babyGender ?? "",
  dueDate: user.dueDate ? user.dueDate.slice(0, 10) : "",
});

export default function ProfileEditForm({ user }: ProfileEditFormProps) {
  const queryClient = useQueryClient();

  const updateUserMutation = useMutation({
    mutationFn: (data: UpdateMeRequest) => updateMe(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CURRENT_USER_QUERY_KEY,
      });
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
          email: values.email.trim(),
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

  const handleCancel = () => {
    formik.resetForm();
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
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

          {formik.touched.email && formik.errors.email && (
            <p className={styles.error}>{formik.errors.email}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="babyGender">
            Стать дитини
          </label>

          <select
            id="babyGender"
            name="babyGender"
            className={styles.select}
            value={formik.values.babyGender}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          >
            <option value="" disabled>
              Оберіть стать
            </option>
            <option value="boy">Хлопчик</option>
            <option value="girl">Дівчинка</option>
            <option value="unknown">Ще не знаю</option>
          </select>

          {formik.touched.babyGender && formik.errors.babyGender && (
            <p className={styles.error}>{formik.errors.babyGender}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="dueDate">
            Планова дата пологів
          </label>

          <input
            id="dueDate"
            name="dueDate"
            type="date"
            className={styles.dateInput}
            value={formik.values.dueDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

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
