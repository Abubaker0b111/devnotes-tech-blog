import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PostTable from "@/components/PostTable";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = {
  title: "All Posts | Admin | DevNotes",
  description: "Publish, edit or delete any post.",
};

export default async function AdminPostsPage() {
  await requireRole(["ADMIN"], "/admin/posts");
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, title: true, published: true, createdAt: true, author: { select: { name: true } }, _count: { select: { comments: true } } },
  });

  return (
    <div>
      <PageHeader title="All Posts" subtitle={`${posts.length} posts by every author, including drafts.`} />
      <PostTable posts={posts} showAuthor redirectTo="/admin/posts" />
    </div>
  );
}
