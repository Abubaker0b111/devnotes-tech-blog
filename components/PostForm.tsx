"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import type { FormState } from "@/lib/form-state";
import FormField, { inputClass } from "./FormField";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

export type PostFormValues = {
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  tags: string;
  published: boolean;
};

interface PostFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  images: readonly string[];
  initial: PostFormValues;
  submitLabel: string;
}

// Client Component: shows a live preview of the chosen cover image and the Server Action's errors.
export default function PostForm({ action, images, initial, submitLabel }: PostFormProps) {
  const [state, formAction] = useActionState(action, {});
  const [cover, setCover] = useState(initial.coverImage);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? { ...initial, published: initial.published ? "on" : "" };

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6">
      <FormField id="title" label="Title" error={errors.title} defaultValue={values.title} />
      <FormField id="excerpt" label="Excerpt" type="textarea" rows={2} error={errors.excerpt} defaultValue={values.excerpt} hint="A one or two sentence summary shown on post cards." />
      <FormField
        id="content"
        label="Content"
        type="textarea"
        rows={12}
        error={errors.content}
        defaultValue={values.content}
        hint="Leave an empty line between paragraphs."
      />
      <FormField id="tags" label="Tags" error={errors.tags} defaultValue={values.tags} hint="Comma separated, 1 to 5 tags, e.g. React, Next.js" />

      <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
        <div>
          <label htmlFor="coverImage" className="mb-1 block text-sm font-medium text-slate-700">
            Cover image
          </label>
          <select
            id="coverImage"
            name="coverImage"
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            className={inputClass(!!errors.coverImage)}
          >
            <option value="">Choose an image</option>
            {images.map((image) => (
              <option key={image} value={image}>
                {image.replace("/images/", "")}
              </option>
            ))}
          </select>
          {errors.coverImage && <p className="mt-1 text-sm text-red-600">{errors.coverImage}</p>}
        </div>
        {cover && <Image src={cover} alt="Cover preview" width={400} height={225} className="h-auto w-full rounded-lg border border-slate-200" />}
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="published" defaultChecked={values.published === "on"} className="h-4 w-4" />
        Published (unticked posts are drafts that only you and admins can see)
      </label>

      <FormMessage error={state.error} success={state.success} />
      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
