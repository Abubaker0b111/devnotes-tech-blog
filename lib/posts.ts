import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { CurrentUser } from "./session";
import { estimateReadTime, slugify } from "./utils";

// Only these fields are sent to pages and API clients (no password hashes, no emails).
export const authorSelect = { id: true, name: true, image: true, role: true } satisfies Prisma.UserSelect;

export const postListSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  readTime: true,
  published: true,
  createdAt: true,
  author: { select: authorSelect },
  tags: { select: { id: true, name: true } },
  _count: { select: { comments: true } },
} satisfies Prisma.PostSelect;

export const postDetailSelect = {
  ...postListSelect,
  content: true,
  updatedAt: true,
  authorId: true,
} satisfies Prisma.PostSelect;

export type PostListItem = Prisma.PostGetPayload<{ select: typeof postListSelect }>;
export type PostDetail = Prisma.PostGetPayload<{ select: typeof postDetailSelect }>;

export type PostQuery = {
  q: string;
  tag: string;
  sort: "newest" | "oldest" | "shortest" | "title";
  page: number;
  limit: number;
};

const orderBy: Record<PostQuery["sort"], Prisma.PostOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  shortest: { readTime: "asc" },
  title: { title: "asc" },
};

/** Published posts with search (?q), tag filter (?tag), sort and pagination. */
export async function listPublishedPosts(query: PostQuery) {
  const where: Prisma.PostWhereInput = { published: true };
  if (query.q) {
    where.OR = [
      { title: { contains: query.q, mode: "insensitive" } },
      { excerpt: { contains: query.q, mode: "insensitive" } },
    ];
  }
  if (query.tag) {
    where.tags = { some: { name: query.tag } };
  }

  const [total, posts] = await prisma.$transaction([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy: orderBy[query.sort],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      select: postListSelect,
    }),
  ]);

  return { posts, total, page: query.page, limit: query.limit, totalPages: Math.max(1, Math.ceil(total / query.limit)) };
}

export function canManagePost(user: Pick<CurrentUser, "id" | "role"> | null, post: { authorId: string }): boolean {
  if (!user) return false;
  return user.role === "ADMIN" || (user.role === "AUTHOR" && post.authorId === user.id);
}

/** Drafts are only visible to their author and to admins. */
export function canViewPost(user: Pick<CurrentUser, "id" | "role"> | null, post: { authorId: string; published: boolean }): boolean {
  return post.published || canManagePost(user, post);
}

async function uniqueSlug(title: string, ignoreId?: string): Promise<string> {
  const base = slugify(title) || "post";
  let slug = base;
  let n = 2;
  while (true) {
    const existing = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === ignoreId) return slug;
    slug = `${base}-${n}`;
    n += 1;
  }
}

function tagConnect(tags: string[]) {
  return tags.map((name) => ({ where: { name }, create: { name } }));
}

export type PostInput = {
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  tags: string[];
  published: boolean;
};

export async function createPost(authorId: string, data: PostInput) {
  return prisma.post.create({
    data: {
      slug: await uniqueSlug(data.title),
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      coverImage: data.coverImage,
      readTime: estimateReadTime(data.content),
      published: data.published,
      author: { connect: { id: authorId } },
      tags: { connectOrCreate: tagConnect(data.tags) },
    },
    select: postDetailSelect,
  });
}

export async function updatePost(id: string, data: Partial<PostInput>) {
  if (data.tags !== undefined) {
    // Remove the old tag links first, then connect the new list below.
    await prisma.post.update({ where: { id }, data: { tags: { set: [] } } });
  }
  return prisma.post.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title, slug: await uniqueSlug(data.title, id) }),
      ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
      ...(data.content !== undefined && { content: data.content, readTime: estimateReadTime(data.content) }),
      ...(data.coverImage !== undefined && { coverImage: data.coverImage }),
      ...(data.published !== undefined && { published: data.published }),
      ...(data.tags !== undefined && { tags: { connectOrCreate: tagConnect(data.tags) } }),
    },
    select: postDetailSelect,
  });
}

/**
 * MongoDB keeps many-to-many links as id arrays on both sides, so we unlink tags
 * and bookmarks first; comments are removed by the onDelete: Cascade rule.
 */
export async function deletePost(id: string) {
  await prisma.post.update({
    where: { id },
    data: { tags: { set: [] }, bookmarkedBy: { set: [] } },
  });
  await prisma.post.delete({ where: { id } });
}

export async function getAllTagNames(): Promise<string[]> {
  const tags = await prisma.tag.findMany({
    where: { posts: { some: { published: true } } },
    orderBy: { name: "asc" },
    select: { name: true },
  });
  return tags.map((tag) => tag.name);
}
