"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { initialFormState } from "@/lib/form-state";
import FormField from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

interface LoginFormProps {
  callbackUrl: string;
}

export default function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction] = useActionState(loginAction, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <FormField id="email" label="Email" type="email" autoComplete="email" error={errors.email} defaultValue={state.values?.email} />
      <FormField id="password" label="Password" type="password" autoComplete="current-password" error={errors.password} />
      <FormMessage error={state.error} />
      <SubmitButton label="Log in" pendingLabel="Logging in..." />
    </form>
  );
}
