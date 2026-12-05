import Link from "next/link";
import { toggleBookmarkAction } from "@/app/actions/bookmarks";
import SubmitButton from "./SubmitButton";

interface BookmarkButtonProps {
  postId: string;
  slug: string;
  isLoggedIn: boolean;
  isSaved: boolean;
}

export default function BookmarkButton({ postId, slug, isLoggedIn, isSaved }: BookmarkButtonProps) {
  if (!isLoggedIn) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(`/posts/${slug}`)}`}
        className="inline-block rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
      >
        ☆ Log in to bookmark
      </Link>
    );
  }
  return (
    <form action={toggleBookmarkAction}>
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="slug" value={slug} />
      <SubmitButton
        label={isSaved ? "★ Bookmarked" : "☆ Bookmark"}
        pendingLabel="Saving..."
        variant={isSaved ? "primary" : "secondary"}
      />
    </form>
  );
}
