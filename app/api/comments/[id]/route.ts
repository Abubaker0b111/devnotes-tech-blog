import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { commentSchema, fieldErrors, isObjectId } from "@/lib/validation";

// PATCH /api/comments/:id – only the user who wrote the comment.
export async function PATCH(request: Request, ctx: RouteContext<"/api/comments/[id]">) {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Comment not found", 404);

    const comment = await prisma.comment.findUnique({ where: { id }, select: { authorId: true } });
    if (!comment) return jsonError("Comment not found", 404);
    if (comment.authorId !== user.id) return jsonError("You can only edit your own comments.", 403);

    const parsed = commentSchema.safeParse((await readJson(request)) ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const updated = await prisma.comment.update({
      where: { id },
      data: { text: parsed.data.text },
      select: { id: true, text: true, createdAt: true, updatedAt: true, postId: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    return serverError(error);
  }
}

// DELETE /api/comments/:id – the comment's owner, or an ADMIN (moderation).
export async function DELETE(_request: Request, ctx: RouteContext<"/api/comments/[id]">) {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("Comment not found", 404);

    const comment = await prisma.comment.findUnique({ where: { id }, select: { authorId: true } });
    if (!comment) return jsonError("Comment not found", 404);
    if (comment.authorId !== user.id && user.role !== "ADMIN") {
      return jsonError("You can only delete your own comments.", 403);
    }

    await prisma.comment.delete({ where: { id } });
    return NextResponse.json({ message: "Comment deleted" });
  } catch (error) {
    return serverError(error);
  }
}
