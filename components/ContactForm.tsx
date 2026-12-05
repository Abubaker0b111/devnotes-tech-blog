"use client";

import { useActionState } from "react";
import { sendContactAction } from "@/app/actions/contact";
import { initialFormState } from "@/lib/form-state";
import FormField, { inputClass } from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

interface ContactFormProps {
  subjects: string[];
  defaultName?: string;
  defaultEmail?: string;
}

// Client Component: useActionState keeps the Server Action's errors/success message between submits.
export default function ContactForm({ subjects, defaultName = "", defaultEmail = "" }: ContactFormProps) {
  const [state, formAction] = useActionState(sendContactAction, initialFormState);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? { name: defaultName, email: defaultEmail };

  if (state.success) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6">
        <h2 className="text-xl font-semibold text-green-800">Message sent!</h2>
        <p className="mt-2 text-green-700">{state.success}</p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
      <FormField id="name" label="Name" error={errors.name} defaultValue={values.name} autoComplete="name" />
      <FormField id="email" label="Email" type="email" error={errors.email} defaultValue={values.email} autoComplete="email" />
      <div>
        <label htmlFor="subject" className="mb-1 block text-sm font-medium text-slate-700">
          Subject
        </label>
        <select id="subject" name="subject" defaultValue={values.subject ?? ""} className={inputClass(!!errors.subject)}>
          <option value="">Select a subject</option>
          {subjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
        {errors.subject && <p className="mt-1 text-sm text-red-600">{errors.subject}</p>}
      </div>
      <FormField id="message" label="Message" type="textarea" rows={5} error={errors.message} defaultValue={values.message} />
      <FormMessage error={state.error} />
      <div>
        <SubmitButton label="Send Message" pendingLabel="Sending..." />
      </div>
    </form>
  );
}
