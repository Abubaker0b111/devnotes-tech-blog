import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import PostCard from "@/components/PostCard";
import { prisma } from "@/lib/prisma";
import { postListSelect } from "@/lib/posts";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "My Bookmarks | DevNotes",
  description: "Posts you have saved to read later.",
};

export default async function BookmarksPage() {
  const user = await requireUser("/dashboard/bookmarks");
  const posts = await prisma.post.findMany({
    where: { bookmarkedByIds: { has: user.id }, published: true },
    orderBy: { createdAt: "desc" },
    select: postListSelect,
  });

  return (
    <div>
      <PageHeader title="My Bookmarks" subtitle="Posts you saved to read later." />
      {posts.length === 0 ? (
        <EmptyState message="You have not bookmarked any posts yet." actionLabel="Browse posts" actionHref="/posts" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} showExcerpt={false} />
          ))}
        </div>
      )}
    </div>
  );
}
