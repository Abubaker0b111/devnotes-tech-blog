import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { canManagePost, canViewPost, deletePost, postDetailSelect, updatePost } from "@/lib/posts";
import { getCurrentUser } from "@/lib/session";
import { fieldErrors, isObjectId, postUpdateSchema } from "@/lib/validation";

// GET /api/posts/:id – public for published posts; drafts only for their author or an admin.
export async function GET(_request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  try {
    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Post not found", 404);

    const post = await prisma.post.findUnique({ where: { id }, select: postDetailSelect });
    const user = await getCurrentUser();
    if (!post || !canViewPost(user, post)) return jsonError("Post not found", 404);

    return NextResponse.json(post);
  } catch (error) {
    return serverError(error);
  }
}

// PATCH /api/posts/:id – the post's author (AUTHOR) or any ADMIN.
export async function PATCH(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  try {
    const { user, response } = await requireApiUser(["AUTHOR", "ADMIN"]);
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Post not found", 404);

    const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
    if (!post) return jsonError("Post not found", 404);
    if (!canManagePost(user, post)) return jsonError("You can only edit your own posts.", 403);

    const body = await readJson(request);
    const parsed = postUpdateSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const updated = await updatePost(id, parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    return serverError(error);
  }
}

// DELETE /api/posts/:id – the post's author (AUTHOR) or any ADMIN.
export async function DELETE(_request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  try {
    const { user, response } = await requireApiUser(["AUTHOR", "ADMIN"]);
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Post not found", 404);

    const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
    if (!post) return jsonError("Post not found", 404);
    if (!canManagePost(user, post)) return jsonError("You can only delete your own posts.", 403);

    await deletePost(id);
    return NextResponse.json({ message: "Post deleted" });
  } catch (error) {
    return serverError(error);
  }
}
