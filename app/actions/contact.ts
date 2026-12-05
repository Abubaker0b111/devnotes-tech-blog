"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { formValue, type FormState } from "@/lib/form-state";
import { contactSchema, fieldErrors } from "@/lib/validation";

export async function sendContactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: formValue(formData, "name"),
    email: formValue(formData, "email"),
    subject: formValue(formData, "subject"),
    message: formValue(formData, "message"),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const user = await getCurrentUser();
  await prisma.contactMessage.create({ data: { ...parsed.data, userId: user?.id ?? null } });
  return { success: `Thank you, ${parsed.data.name}. We will get back to you soon.` };
}
