"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireUser } from "@/lib/session";
import { formValue, type FormState } from "@/lib/form-state";
import { commentSchema, fieldErrors, isObjectId } from "@/lib/validation";

export async function addCommentAction(postId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please log in to comment." };

  const values = { text: formValue(formData, "text") };
  const parsed = commentSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  if (!isObjectId(postId)) return { error: "Post not found." };
  const post = await prisma.post.findFirst({ where: { id: postId, published: true }, select: { slug: true } });
  if (!post) return { error: "Post not found." };

  await prisma.comment.create({ data: { text: parsed.data.text, postId, authorId: user.id } });
  revalidatePath(`/posts/${post.slug}`);
  return { success: "Thanks! Your comment has been added." };
}

export async function updateCommentAction(commentId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = { text: formValue(formData, "text") };
  if (!isObjectId(commentId)) return { error: "Comment not found." };

  // Ownership check: the comment must belong to the logged-in user.
  const comment = await prisma.comment.findFirst({
    where: { id: commentId, authorId: user.id },
    select: { post: { select: { slug: true } } },
  });
  if (!comment) return { error: "Comment not found." };

  const parsed = commentSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  await prisma.comment.update({ where: { id: commentId }, data: { text: parsed.data.text } });
  revalidatePath(`/posts/${comment.post.slug}`);
  revalidatePath("/dashboard/comments");
  return { success: "Comment updated.", values };
}

export async function deleteCommentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const commentId = formValue(formData, "commentId");
  if (!isObjectId(commentId)) return;

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { authorId: true, post: { select: { slug: true } } },
  });
  // Owners can delete their own comments; admins can delete any comment.
  if (!comment || (comment.authorId !== user.id && user.role !== "ADMIN")) return;

  await prisma.comment.delete({ where: { id: commentId } });
  revalidatePath(`/posts/${comment.post.slug}`);
  revalidatePath("/dashboard/comments");
  revalidatePath("/admin/comments");
}
