import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CommentEditForm from "@/components/CommentEditForm";
import PageHeader from "@/components/PageHeader";
import { updateCommentAction } from "@/app/actions/comments";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { isObjectId } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Edit Comment | DevNotes",
  description: "Edit one of your comments.",
};

export default async function EditCommentPage({ params }: PageProps<"/dashboard/comments/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/comments/${id}`);
  if (!isObjectId(id)) notFound();

  // Ownership check: the query also filters by authorId, so changing the id in the
  // URL to someone else's comment simply finds nothing and shows the 404 page.
  const comment = await prisma.comment.findFirst({
    where: { id, authorId: user.id },
    select: { id: true, text: true, post: { select: { title: true, slug: true } } },
  });
  if (!comment) notFound();

  return (
    <div className="max-w-2xl">
      <PageHeader title="Edit Comment" subtitle={`On "${comment.post.title}"`} />
      <CommentEditForm action={updateCommentAction.bind(null, comment.id)} initialText={comment.text} />
      <Link href={`/posts/${comment.post.slug}`} className="mt-4 inline-block text-sm font-semibold text-cyan-700 hover:underline">
        ← Back to the post
      </Link>
    </div>
  );
}
