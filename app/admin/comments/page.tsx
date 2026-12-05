import type { Metadata } from "next";
import Link from "next/link";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import PageHeader from "@/components/PageHeader";
import { deleteCommentAction } from "@/app/actions/comments";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Comments | Admin | DevNotes",
  description: "Moderate comments from every user.",
};

export default async function AdminCommentsPage() {
  await requireRole(["ADMIN"], "/admin/comments");
  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, text: true, createdAt: true, author: { select: { name: true } }, post: { select: { title: true, slug: true } } },
  });

  return (
    <div>
      <PageHeader title="Comments" subtitle={`${comments.length} comments. Delete anything that breaks the rules.`} />
      <ul className="flex flex-col gap-3">
        {comments.map((comment) => (
          <li key={comment.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700">{comment.author.name}</span> on{" "}
              <Link href={`/posts/${comment.post.slug}`} className="text-cyan-700 hover:underline">
                {comment.post.title}
              </Link>{" "}
              · {formatDate(comment.createdAt)}
            </p>
            <p className="mt-2 text-sm text-slate-700">{comment.text}</p>
            <form action={deleteCommentAction} className="mt-2">
              <input type="hidden" name="commentId" value={comment.id} />
              <ConfirmSubmit label="Delete" message="Delete this comment?" />
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
