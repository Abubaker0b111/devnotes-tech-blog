"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canManagePost, createPost, deletePost, updatePost } from "@/lib/posts";
import { requireRole } from "@/lib/session";
import { formValue, type FormState } from "@/lib/form-state";
import { fieldErrors, isObjectId, parseTags, postSchema } from "@/lib/validation";

function readPostForm(formData: FormData) {
  const values = {
    title: formValue(formData, "title"),
    excerpt: formValue(formData, "excerpt"),
    content: formValue(formData, "content"),
    coverImage: formValue(formData, "coverImage"),
    tags: formValue(formData, "tags"),
    published: formData.get("published") === "on" ? "on" : "",
  };
  const parsed = postSchema.safeParse({
    ...values,
    tags: parseTags(values.tags),
    published: values.published === "on",
  });
  return { values, parsed };
}

export async function createPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Checked on the server: only AUTHOR and ADMIN can create posts.
  const user = await requireRole(["AUTHOR", "ADMIN"]);

  const { values, parsed } = readPostForm(formData);
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const post = await createPost(user.id, parsed.data);
  revalidatePath("/posts");
  redirect(`/dashboard/posts?created=${post.slug}`);
}

export async function updatePostAction(postId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireRole(["AUTHOR", "ADMIN"]);
  if (!isObjectId(postId)) return { error: "Post not found." };

  // Ownership check: authors may only edit their own posts (admins may edit any).
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } });
  if (!post) return { error: "Post not found." };
  if (!canManagePost(user, post)) return { error: "You can only edit your own posts." };

  const { values, parsed } = readPostForm(formData);
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const updated = await updatePost(postId, parsed.data);
  revalidatePath("/posts");
  revalidatePath(`/posts/${updated.slug}`);
  return { success: "Post saved.", values };
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const user = await requireRole(["AUTHOR", "ADMIN"]);
  const postId = formValue(formData, "postId");
  if (!isObjectId(postId)) return;

  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } });
  if (!post || !canManagePost(user, post)) return;

  await deletePost(postId);
  revalidatePath("/posts");
  revalidatePath("/dashboard/posts");
  revalidatePath("/admin/posts");
  const back = formValue(formData, "redirectTo");
  if (back === "/admin/posts" || back === "/dashboard/posts") redirect(back);
}

export async function togglePublishAction(formData: FormData): Promise<void> {
  const user = await requireRole(["AUTHOR", "ADMIN"]);
  const postId = formValue(formData, "postId");
  if (!isObjectId(postId)) return;

  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true, published: true } });
  if (!post || !canManagePost(user, post)) return;

  await prisma.post.update({ where: { id: postId }, data: { published: !post.published } });
  revalidatePath("/posts");
  revalidatePath("/dashboard/posts");
  revalidatePath("/admin/posts");
}
