"use client";
import { updateMe, uploadAvatar } from "@/lib/api/clientApi";
import { Field, Form, Formik } from "formik";
import { useRouter } from "next/navigation";

const initialValues: OnboardingFormValues = {
  avatar: null,
  babyGender: "unknown",
  dueDate: "",
};

type OnboardingFormValues = {
  avatar: File | null;
  babyGender: "boy" | "girl" | "unknown";
  dueDate: string;
};

export default function OnboardingForm() {
  const router = useRouter();
  const handleSubmit = async (values: OnboardingFormValues) => {
    try {
      await updateMe({
        babyGender: values.babyGender,
        dueDate: values.dueDate,
      });

      if (values.avatar) {
        await uploadAvatar(values.avatar);
      }

      router.push("/");
    } catch (error) {}
  };

  return (
    <div>
      <Formik onSubmit={handleSubmit} initialValues={initialValues}>
        {({ setFieldValue }) => {
          const handlerInputChange = (
            event: React.ChangeEvent<HTMLInputElement>,
          ) => {
            const file = event.currentTarget.files?.[0];

            if (file) {
              setFieldValue("avatar", file);
            }
          };

          return (
            <Form>
              <input
                type="file"
                name="avatar"
                accept="image/*"
                onChange={handlerInputChange}
              />

              <Field as="select" name="babyGender">
                <option value="boy">Хлопчик</option>
                <option value="girl">Дівчинка</option>
                <option value="unknown">Ще не знаю</option>
              </Field>

              <Field type="date" name="dueDate" />

              <button type="submit">Зберегти</button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
