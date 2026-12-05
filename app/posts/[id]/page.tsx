import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookmarkButton from "@/components/BookmarkButton";
import Button from "@/components/Button";
import CommentSection from "@/components/CommentSection";
import TagBadge from "@/components/TagBadge";
import { prisma } from "@/lib/prisma";
import { authorSelect, canManagePost, canViewPost, postDetailSelect } from "@/lib/posts";
import { getCurrentUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";

// The [id] segment is the post's slug, e.g. /posts/react-19-features
async function getPost(slug: string) {
  return prisma.post.findUnique({ where: { slug }, select: { ...postDetailSelect, bookmarkedByIds: true } });
}

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const post = await getPost(id);
  if (!post || !post.published) {
    return { title: "Post Not Found | DevNotes" };
  }
  return { title: `${post.title} | DevNotes`, description: post.excerpt };
}

export default async function PostDetailPage({ params }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  const [post, user] = await Promise.all([getPost(id), getCurrentUser()]);

  // Unknown slug, or a draft the visitor is not allowed to see -> 404
  if (!post || !canViewPost(user, post)) {
    notFound();
  }

  const comments = await prisma.comment.findMany({
    where: { postId: post.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, text: true, createdAt: true, updatedAt: true, author: { select: authorSelect } },
  });

  return (
    <article className="mx-auto max-w-3xl">
      {!post.published && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          This post is a draft. Only its author and admins can see it.
        </p>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <TagBadge key={tag.id} label={tag.name} href={`/posts?tag=${encodeURIComponent(tag.name)}`} />
        ))}
      </div>
      <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-sm text-slate-500">
        By {post.author.name} · {formatDate(post.createdAt)} · {post.readTime} min read
      </p>

      <Image src={post.coverImage} alt={post.title} width={1200} height={675} priority className="mt-6 h-auto w-full rounded-xl" />

      <div className="mt-8 flex flex-col gap-5 text-lg leading-relaxed text-slate-700">
        {post.content.split(/\n\s*\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button label="← Back to all posts" href="/posts" variant="secondary" />
        {post.published && (
          <BookmarkButton postId={post.id} slug={post.slug} isLoggedIn={!!user} isSaved={!!user && post.bookmarkedByIds.includes(user.id)} />
        )}
        {canManagePost(user, post) && (
          <Link href={`/dashboard/posts/${post.id}/edit`} className="text-sm font-semibold text-cyan-700 hover:underline">
            Edit post
          </Link>
        )}
      </div>

      {post.published && (
        <CommentSection postId={post.id} slug={post.slug} comments={comments} currentUser={user ? { id: user.id, role: user.role } : null} />
      )}
    </article>
  );
}
