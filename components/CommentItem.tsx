import Link from "next/link";
import { deleteCommentAction } from "@/app/actions/comments";
import { formatDate } from "@/lib/utils";
import ConfirmSubmit from "./ConfirmSubmit";

export type CommentView = {
  id: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
  author: { id: string; name: string; role: string };
};

interface CommentItemProps {
  comment: CommentView;
  canEdit: boolean;
  canDelete: boolean;
}

export default function CommentItem({ comment, canEdit, canDelete }: CommentItemProps) {
  const edited = comment.updatedAt.getTime() - comment.createdAt.getTime() > 1000;
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-slate-900">
          {comment.author.name}
          {comment.author.role !== "USER" && (
            <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">{comment.author.role}</span>
          )}
        </p>
        <p className="text-xs text-slate-500">
          {formatDate(comment.createdAt)}
          {edited && " · edited"}
        </p>
      </div>
      <p className="mt-2 text-sm whitespace-pre-line text-slate-700">{comment.text}</p>
      {(canEdit || canDelete) && (
        <div className="mt-2 flex gap-4">
          {canEdit && (
            <Link href={`/dashboard/comments/${comment.id}`} className="text-xs font-semibold text-cyan-700 hover:underline">
              Edit
            </Link>
          )}
          {canDelete && (
            <form action={deleteCommentAction}>
              <input type="hidden" name="commentId" value={comment.id} />
              <ConfirmSubmit label="Delete" message="Delete this comment?" />
            </form>
          )}
        </div>
      )}
    </li>
  );
}
