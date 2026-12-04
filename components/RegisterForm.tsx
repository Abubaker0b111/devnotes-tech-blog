"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { initialFormState } from "@/lib/form-state";
import FormField from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

export default function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <FormField id="name" label="Name" autoComplete="name" error={errors.name} defaultValue={state.values?.name} />
      <FormField id="email" label="Email" type="email" autoComplete="email" error={errors.email} defaultValue={state.values?.email} />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
        hint="At least 8 characters with an uppercase letter, a lowercase letter and a number."
      />
      <FormField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword} />
      <FormMessage error={state.error} />
      <SubmitButton label="Create account" pendingLabel="Creating account..." />
    </form>
  );
}
