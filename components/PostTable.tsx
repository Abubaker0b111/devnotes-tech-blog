import Link from "next/link";
import { deletePostAction, togglePublishAction } from "@/app/actions/posts";
import { formatDate } from "@/lib/utils";
import ConfirmSubmit from "./ConfirmSubmit";

export type PostRow = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  createdAt: Date;
  author: { name: string };
  _count: { comments: number };
};

interface PostTableProps {
  posts: PostRow[];
  showAuthor: boolean;
  redirectTo: "/dashboard/posts" | "/admin/posts";
}

export default function PostTable({ posts, showAuthor, redirectTo }: PostTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-slate-100 text-xs text-slate-600 uppercase">
          <tr>
            <th className="px-4 py-3">Title</th>
            {showAuthor && <th className="px-4 py-3">Author</th>}
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Comments</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {posts.map((post) => (
            <tr key={post.id}>
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link href={`/posts/${post.slug}`} className="hover:text-cyan-700">
                  {post.title}
                </Link>
              </td>
              {showAuthor && <td className="px-4 py-3 text-slate-600">{post.author.name}</td>}
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${post.published ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                  {post.published ? "Published" : "Draft"}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600">{formatDate(post.createdAt)}</td>
              <td className="px-4 py-3 text-slate-600">{post._count.comments}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/dashboard/posts/${post.id}/edit`} className="text-xs font-semibold text-cyan-700 hover:underline">
                    Edit
                  </Link>
                  <form action={togglePublishAction}>
                    <input type="hidden" name="postId" value={post.id} />
                    <button type="submit" className="text-xs font-semibold text-slate-700 hover:underline">
                      {post.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <form action={deletePostAction}>
                    <input type="hidden" name="postId" value={post.id} />
                    <input type="hidden" name="redirectTo" value={redirectTo} />
                    <ConfirmSubmit label="Delete" message={`Delete "${post.title}"? Its comments will be deleted too.`} />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
