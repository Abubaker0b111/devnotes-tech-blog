"use client";

import { useActionState, useState } from "react";
import { addCommentAction } from "@/app/actions/comments";
import { initialFormState, type FormState } from "@/lib/form-state";
import { inputClass } from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

interface CommentFormProps {
  postId: string;
}

// Client Component: tracks the typed text (live character counter) and shows the Server Action's result.
export default function CommentForm({ postId }: CommentFormProps) {
  const [text, setText] = useState("");
  const [state, formAction] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await addCommentAction(postId, prev, formData);
    if (result.success) setText(""); // clear the box after a successful comment
    return result;
  }, initialFormState);

  return (
    <form action={formAction} noValidate className="mt-8 flex flex-col gap-4 rounded-xl bg-slate-100 p-5">
      <h3 className="text-lg font-semibold text-slate-900">Leave a comment</h3>
      <div>
        <label htmlFor="text" className="mb-1 block text-sm font-medium text-slate-700">
          Comment
        </label>
        <textarea
          id="text"
          name="text"
          rows={4}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={inputClass(!!state.fieldErrors?.text)}
        />
        <p className="mt-1 text-right text-xs text-slate-500">{text.length}/500</p>
        {state.fieldErrors?.text && <p className="mt-1 text-sm text-red-600">{state.fieldErrors.text}</p>}
      </div>
      <FormMessage error={state.error} success={state.success} />
      <div>
        <SubmitButton label="Post Comment" pendingLabel="Posting..." />
      </div>
    </form>
  );
}
