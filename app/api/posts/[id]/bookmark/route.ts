import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireApiUser, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/validation";

async function setBookmark(ctx: RouteContext<"/api/posts/[id]/bookmark">, saved: boolean) {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Post not found", 404);
    const post = await prisma.post.findFirst({ where: { id, published: true }, select: { id: true } });
    if (!post) return jsonError("Post not found", 404);

    // Always the logged-in user's own bookmarks – the user id never comes from the request.
    await prisma.user.update({
      where: { id: user.id },
      data: { bookmarkedPosts: saved ? { connect: { id } } : { disconnect: { id } } },
    });
    return NextResponse.json({ postId: id, bookmarked: saved }, { status: saved ? 201 : 200 });
  } catch (error) {
    return serverError(error);
  }
}

// POST /api/posts/:id/bookmark – logged in. Saves the post.
export async function POST(_request: Request, ctx: RouteContext<"/api/posts/[id]/bookmark">) {
  return setBookmark(ctx, true);
}

// DELETE /api/posts/:id/bookmark – logged in. Removes the bookmark.
export async function DELETE(_request: Request, ctx: RouteContext<"/api/posts/[id]/bookmark">) {
  return setBookmark(ctx, false);
}
