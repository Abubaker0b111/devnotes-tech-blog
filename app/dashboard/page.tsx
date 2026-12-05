import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import Button from "@/components/Button";
import { prisma } from "@/lib/prisma";
import { canWritePosts, requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Dashboard | DevNotes",
  description: "Your bookmarks, comments and posts.",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");

  // Every count is filtered by the logged-in user's id.
  const [bookmarks, comments, posts, drafts] = await Promise.all([
    prisma.post.count({ where: { bookmarkedByIds: { has: user.id }, published: true } }),
    prisma.comment.count({ where: { authorId: user.id } }),
    prisma.post.count({ where: { authorId: user.id } }),
    prisma.post.count({ where: { authorId: user.id, published: false } }),
  ]);

  return (
    <div>
      <PageHeader title={`Hi, ${user.name}`} subtitle={`You are logged in as ${user.email} (${user.role}).`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Bookmarked posts" value={bookmarks} href="/dashboard/bookmarks" />
        <StatCard label="Comments written" value={comments} href="/dashboard/comments" />
        {canWritePosts(user.role) && (
          <>
            <StatCard label="My posts" value={posts} href="/dashboard/posts" />
            <StatCard label="Drafts" value={drafts} href="/dashboard/posts" />
          </>
        )}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button label="Browse posts" href="/posts" />
        {canWritePosts(user.role) && <Button label="Write a post" href="/dashboard/posts/new" variant="secondary" />}
        {user.role === "ADMIN" && <Button label="Open admin area" href="/admin" variant="secondary" />}
      </div>
      {user.role === "USER" && (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          Want to write for DevNotes? Send a message with the subject &quot;Write for us&quot; on the contact page and an admin
          can make you an author.
        </p>
      )}
    </div>
  );
}
