import type { Metadata } from "next";
import Link from "next/link";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { deleteCommentAction } from "@/app/actions/comments";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Comments | DevNotes",
  description: "Edit or delete the comments you have written.",
};

export default async function MyCommentsPage() {
  const user = await requireUser("/dashboard/comments");
  const comments = await prisma.comment.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, text: true, createdAt: true, post: { select: { title: true, slug: true } } },
  });

  return (
    <div>
      <PageHeader title="My Comments" subtitle="Only you can edit or delete these." />
      {comments.length === 0 ? (
        <EmptyState message="You have not written any comments yet." actionLabel="Browse posts" actionHref="/posts" />
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => (
            <li key={comment.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">
                On{" "}
                <Link href={`/posts/${comment.post.slug}`} className="font-semibold text-cyan-700 hover:underline">
                  {comment.post.title}
                </Link>{" "}
                · {formatDate(comment.createdAt)}
              </p>
              <p className="mt-2 text-sm text-slate-700">{comment.text}</p>
              <div className="mt-2 flex gap-4">
                <Link href={`/dashboard/comments/${comment.id}`} className="text-xs font-semibold text-cyan-700 hover:underline">
                  Edit
                </Link>
                <form action={deleteCommentAction}>
                  <input type="hidden" name="commentId" value={comment.id} />
                  <ConfirmSubmit label="Delete" message="Delete this comment?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
