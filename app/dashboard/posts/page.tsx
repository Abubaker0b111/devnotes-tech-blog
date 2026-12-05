import type { Metadata } from "next";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import FormMessage from "@/components/FormMessage";
import PageHeader from "@/components/PageHeader";
import PostTable from "@/components/PostTable";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = {
  title: "My Posts | DevNotes",
  description: "Manage the posts you have written.",
};

export default async function MyPostsPage({ searchParams }: PageProps<"/dashboard/posts">) {
  // AUTHOR and ADMIN only. Authors only ever see their own posts here.
  const user = await requireRole(["AUTHOR", "ADMIN"], "/dashboard/posts");
  const { created } = await searchParams;

  const posts = await prisma.post.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, title: true, published: true, createdAt: true, author: { select: { name: true } }, _count: { select: { comments: true } } },
  });

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="My Posts" subtitle="Posts you have written. You can only edit or delete your own." />
        <Button label="Write a post" href="/dashboard/posts/new" />
      </div>
      {typeof created === "string" && (
        <div className="mb-4">
          <FormMessage success="Your post was created." />
        </div>
      )}
      {posts.length === 0 ? (
        <EmptyState message="You have not written any posts yet." actionLabel="Write your first post" actionHref="/dashboard/posts/new" />
      ) : (
        <PostTable posts={posts} showAuthor={false} redirectTo="/dashboard/posts" />
      )}
    </div>
  );
}
