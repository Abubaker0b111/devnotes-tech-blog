"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formValue } from "@/lib/form-state";
import { isObjectId } from "@/lib/validation";

export async function toggleBookmarkAction(formData: FormData): Promise<void> {
  const postId = formValue(formData, "postId");
  const slug = formValue(formData, "slug");
  const user = await requireUser(slug ? `/posts/${slug}` : "/posts");
  if (!isObjectId(postId)) return;

  const post = await prisma.post.findFirst({
    where: { id: postId, published: true },
    select: { slug: true, bookmarkedByIds: true },
  });
  if (!post) return;

  const isSaved = post.bookmarkedByIds.includes(user.id);
  await prisma.user.update({
    where: { id: user.id },
    data: { bookmarkedPosts: isSaved ? { disconnect: { id: postId } } : { connect: { id: postId } } },
  });
  revalidatePath(`/posts/${post.slug}`);
  revalidatePath("/dashboard/bookmarks");
}
