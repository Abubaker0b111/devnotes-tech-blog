import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import PostForm from "@/components/PostForm";
import { updatePostAction } from "@/app/actions/posts";
import { coverImages } from "@/lib/images";
import { prisma } from "@/lib/prisma";
import { canManagePost } from "@/lib/posts";
import { requireRole } from "@/lib/session";
import { isObjectId } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Edit Post | DevNotes",
  description: "Edit one of your posts.",
};

export default async function EditPostPage({ params }: PageProps<"/dashboard/posts/[id]/edit">) {
  const { id } = await params;
  const user = await requireRole(["AUTHOR", "ADMIN"], `/dashboard/posts/${id}/edit`);
  if (!isObjectId(id)) notFound();

  const post = await prisma.post.findUnique({
    where: { id },
    select: { id: true, slug: true, title: true, excerpt: true, content: true, coverImage: true, published: true, authorId: true, tags: { select: { name: true } } },
  });

  // Ownership check: another author's post id in the URL gives a 404, not their post.
  if (!post || !canManagePost(user, post)) notFound();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Edit Post" subtitle={post.title} />
      <PostForm
        action={updatePostAction.bind(null, post.id)}
        images={coverImages}
        submitLabel="Save changes"
        initial={{
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          tags: post.tags.map((tag) => tag.name).join(", "),
          published: post.published,
        }}
      />
      <Link href={`/posts/${post.slug}`} className="mt-4 inline-block text-sm font-semibold text-cyan-700 hover:underline">
        View post →
      </Link>
    </div>
  );
}
