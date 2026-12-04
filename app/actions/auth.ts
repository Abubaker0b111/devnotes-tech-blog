"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/lib/auth";
import { formValue, type FormState } from "@/lib/form-state";
import { fieldErrors, loginSchema, registerSchema } from "@/lib/validation";
import { safeCallbackUrl } from "@/lib/utils";

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { name: formValue(formData, "name"), email: formValue(formData, "email") };
  const parsed = registerSchema.safeParse({
    ...values,
    password: formValue(formData, "password"),
    confirmPassword: formValue(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const { name, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return { fieldErrors: { email: "An account with this email already exists." }, values };
  }

  // Passwords are hashed with bcrypt (10 salt rounds) – never stored as plain text.
  await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), role: "USER" },
  });

  // Log the new user in straight away. signIn() redirects by throwing, so it must not be caught.
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return {};
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: formValue(formData, "email") };
  const parsed = loginSchema.safeParse({ email: values.email, password: formValue(formData, "password") });
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const callbackUrl = safeCallbackUrl(formValue(formData, "callbackUrl"), "/dashboard");

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: callbackUrl });
  } catch (error) {
    if (error instanceof AuthError) {
      // Same message for "no such email" and "wrong password" so attackers cannot find valid emails.
      return { error: "Incorrect email or password.", values };
    }
    throw error; // the redirect after a successful login
  }
  return {};
}

export async function githubLoginAction(formData: FormData): Promise<void> {
  const callbackUrl = safeCallbackUrl(formValue(formData, "callbackUrl"), "/dashboard");
  await signIn("github", { redirectTo: callbackUrl });
}

export async function logoutAction(): Promise<void> {
  // Clears the session cookie and goes back to the home page.
  await signOut({ redirectTo: "/" });
}
