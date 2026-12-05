import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { authorSelect } from "@/lib/posts";
import { commentSchema, fieldErrors, isObjectId } from "@/lib/validation";

async function findPublishedPost(id: string) {
  if (!isObjectId(id)) return null;
  return prisma.post.findFirst({ where: { id, published: true }, select: { id: true } });
}

// GET /api/posts/:id/comments – public.
export async function GET(_request: Request, ctx: RouteContext<"/api/posts/[id]/comments">) {
  try {
    const { id } = await ctx.params;
    const post = await findPublishedPost(id);
    if (!post) return jsonError("Post not found", 404);

    const comments = await prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, text: true, createdAt: true, updatedAt: true, author: { select: authorSelect } },
    });
    return NextResponse.json(comments);
  } catch (error) {
    return serverError(error);
  }
}

// POST /api/posts/:id/comments – any logged-in user. Body: { "text": "..." }
export async function POST(request: Request, ctx: RouteContext<"/api/posts/[id]/comments">) {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const { id } = await ctx.params;
    const post = await findPublishedPost(id);
    if (!post) return jsonError("Post not found", 404);

    const parsed = commentSchema.safeParse((await readJson(request)) ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const comment = await prisma.comment.create({
      data: { text: parsed.data.text, postId: post.id, authorId: user.id },
      select: { id: true, text: true, createdAt: true, author: { select: authorSelect } },
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
