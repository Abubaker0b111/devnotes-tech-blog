import { z } from "zod";
import { coverImages } from "./images";

// Every piece of user input (forms and API bodies) is checked with one of these schemas.

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");

export function isObjectId(value: string): boolean {
  return objectIdSchema.safeParse(value).success;
}

const email = z
  .string({ error: "Email is required." })
  .trim()
  .toLowerCase()
  .min(1, "Email is required.")
  .email("Please enter a valid email address.");

export const registerSchema = z
  .object({
    name: z
      .string({ error: "Name is required." })
      .trim()
      .min(1, "Name is required.")
      .min(3, "Name must be at least 3 characters.")
      .max(50, "Name must be at most 50 characters."),
    email,
    password: z
      .string({ error: "Password is required." })
      .min(1, "Password is required.")
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be at most 72 characters.")
      .regex(/[a-z]/, "Password needs a lowercase letter.")
      .regex(/[A-Z]/, "Password needs an uppercase letter.")
      .regex(/[0-9]/, "Password needs a number."),
    confirmPassword: z.string({ error: "Please confirm your password." }).min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password is required." }).min(1, "Password is required."),
});

const tagName = z
  .string()
  .trim()
  .min(2, "Each tag must be at least 2 characters.")
  .max(20, "Each tag must be at most 20 characters.")
  .regex(/^[A-Za-z0-9.+# -]+$/, "Tags can only contain letters, numbers, spaces and . + # -");

export const postSchema = z.object({
  title: z.string({ error: "Title is required." }).trim().min(5, "Title must be at least 5 characters.").max(120, "Title must be at most 120 characters."),
  excerpt: z.string({ error: "Excerpt is required." }).trim().min(10, "Excerpt must be at least 10 characters.").max(300, "Excerpt must be at most 300 characters."),
  content: z.string({ error: "Content is required." }).trim().min(50, "Content must be at least 50 characters.").max(20000, "Content is too long."),
  coverImage: z.enum(coverImages, { error: "Please choose a cover image." }),
  tags: z.array(tagName).min(1, "Add at least one tag.").max(5, "Use at most 5 tags."),
  published: z.boolean().default(true),
});

// For PATCH requests every field is optional, but at least one must be sent.
export const postUpdateSchema = postSchema.partial().refine((data) => Object.keys(data).length > 0, {
  message: "Send at least one field to update.",
});

export const commentSchema = z.object({
  text: z
    .string({ error: "Comment cannot be empty." })
    .trim()
    .min(1, "Comment cannot be empty.")
    .min(5, "Comment must be at least 5 characters.")
    .max(500, "Comment must be at most 500 characters."),
});

export const contactSchema = z.object({
  name: z.string({ error: "Name is required." }).trim().min(3, "Name must be at least 3 characters.").max(50, "Name is too long."),
  email,
  subject: z.enum(["Suggest a topic", "Write for us", "Report a mistake", "Other"], { error: "Please choose a subject." }),
  message: z.string({ error: "Message is required." }).trim().min(10, "Message must be at least 10 characters.").max(2000, "Message is too long."),
});

export const roleSchema = z.object({
  role: z.enum(["USER", "AUTHOR", "ADMIN"], { error: "Role must be USER, AUTHOR or ADMIN." }),
});

export const postQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  tag: z.string().trim().max(30).optional().default(""),
  sort: z.enum(["newest", "oldest", "shortest", "title"]).catch("newest").default("newest"),
  page: z.coerce.number().int().min(1).catch(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).catch(6).default(6),
});

/** Turn a comma separated string like "React, Next.js" into a clean list of unique tags. */
export function parseTags(raw: string): string[] {
  const tags = raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

/** Collect the first error message for each field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "form";
    if (!result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
