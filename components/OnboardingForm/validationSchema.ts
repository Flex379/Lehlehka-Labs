import * as Yup from "yup";

export const onboardingSchema = Yup.object({
  dueDate: Yup.string().required("Це поле обов'язкове"),
});
