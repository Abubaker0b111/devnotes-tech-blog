import Link from "next/link";
import CommentForm from "./CommentForm";
import CommentItem, { type CommentView } from "./CommentItem";

interface CommentSectionProps {
  postId: string;
  slug: string;
  comments: CommentView[];
  currentUser: { id: string; role: string } | null;
}

export default function CommentSection({ postId, slug, comments, currentUser }: CommentSectionProps) {
  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-2xl font-bold text-slate-900">Comments ({comments.length})</h2>

      {comments.length === 0 ? (
        <p className="mt-4 text-slate-500">No comments yet. Be the first to comment!</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {comments.map((comment) => {
            const isOwner = currentUser?.id === comment.author.id;
            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                canEdit={isOwner}
                canDelete={isOwner || currentUser?.role === "ADMIN"}
              />
            );
          })}
        </ul>
      )}

      {currentUser ? (
        <CommentForm postId={postId} />
      ) : (
        <p className="mt-8 rounded-xl bg-slate-100 p-5 text-sm text-slate-700">
          <Link href={`/login?callbackUrl=${encodeURIComponent(`/posts/${slug}`)}`} className="font-semibold text-cyan-700 hover:underline">
            Log in
          </Link>{" "}
          or{" "}
          <Link href="/register" className="font-semibold text-cyan-700 hover:underline">
            create an account
          </Link>{" "}
          to leave a comment.
        </p>
      )}
    </section>
  );
}
