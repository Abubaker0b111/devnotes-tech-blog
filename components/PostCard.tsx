import Image from "next/image";
import Link from "next/link";
import type { PostListItem } from "@/lib/posts";
import { formatDate } from "@/lib/utils";
import TagBadge from "./TagBadge";

interface PostCardProps {
  post: PostListItem;
  showExcerpt?: boolean;
}

export default function PostCard({ post, showExcerpt = true }: PostCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md">
      <Link href={`/posts/${post.slug}`}>
        <Image src={post.coverImage} alt={post.title} width={1200} height={675} className="h-auto w-full" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <TagBadge key={tag.id} label={tag.name} href={`/posts?tag=${encodeURIComponent(tag.name)}`} />
          ))}
        </div>
        <Link href={`/posts/${post.slug}`}>
          <h2 className="text-lg font-semibold text-slate-900 hover:text-cyan-700">{post.title}</h2>
        </Link>
        {showExcerpt && <p className="text-sm text-slate-600">{post.excerpt}</p>}
        <p className="mt-auto text-xs text-slate-500">
          {post.author.name} · {formatDate(post.createdAt)} · {post.readTime} min read · {post._count.comments} comments
        </p>
      </div>
    </article>
  );
}
