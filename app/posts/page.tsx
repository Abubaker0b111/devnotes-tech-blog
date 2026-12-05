import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import PostCard from "@/components/PostCard";
import PostFilters from "@/components/PostFilters";
import { getAllTagNames, listPublishedPosts } from "@/lib/posts";
import { postQuerySchema } from "@/lib/validation";

export const metadata: Metadata = {
  title: "All Posts | DevNotes",
  description: "Search, filter by tag and sort all DevNotes articles.",
};

// Server Component: search, tag filter, sort and page number come from the URL and are run as a database query.
export default async function PostsPage({ searchParams }: PageProps<"/posts">) {
  const raw = await searchParams;
  const query = postQuerySchema.parse({
    q: typeof raw.q === "string" ? raw.q : undefined,
    tag: typeof raw.tag === "string" ? raw.tag : undefined,
    sort: typeof raw.sort === "string" ? raw.sort : undefined,
    page: typeof raw.page === "string" ? raw.page : undefined,
    limit: 6,
  });

  const [result, tags] = await Promise.all([listPublishedPosts(query), getAllTagNames()]);

  const params: Record<string, string> = {};
  if (query.q) params.q = query.q;
  if (query.tag) params.tag = query.tag;
  if (query.sort !== "newest") params.sort = query.sort;

  return (
    <div>
      <PageHeader title="All Posts" subtitle="Search by title, filter by tag and sort the list." />
      {/* key makes the filters reset their local state when the URL changes */}
      <PostFilters key={JSON.stringify(params)} tags={tags} q={query.q} tag={query.tag} sort={query.sort} />

      <p className="mb-4 text-sm text-slate-500">
        Showing {result.posts.length} of {result.total} posts
        {result.totalPages > 1 && ` · page ${result.page} of ${result.totalPages}`}
      </p>

      {result.posts.length === 0 ? (
        <EmptyState message="No posts match your search." actionLabel="Clear filters" actionHref="/posts" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} basePath="/posts" params={params} />
    </div>
  );
}
