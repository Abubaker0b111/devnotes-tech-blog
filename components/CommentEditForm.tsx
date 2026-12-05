"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";
import FormField from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

interface CommentEditFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initialText: string;
}

export default function CommentEditForm({ action, initialText }: CommentEditFormProps) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
      <FormField id="text" label="Comment" type="textarea" rows={5} error={state.fieldErrors?.text} defaultValue={state.values?.text ?? initialText} />
      <FormMessage error={state.error} success={state.success} />
      <div>
        <SubmitButton label="Save comment" />
      </div>
    </form>
  );
}
