import * as Yup from "yup";

export const validationSchema = Yup.object({
  name: Yup.string().trim().required("Введіть ім'я"),

  email: Yup.string()
    .trim()
    .email("Введіть коректну електронну адресу")
    .required("Введіть email"),

  babyGender: Yup.string().oneOf(
    ["boy", "girl", "unknown", ""],
    "Оберіть стать дитини",
  ),

  dueDate: Yup.string().required("Оберіть планову дату пологів"),
});
