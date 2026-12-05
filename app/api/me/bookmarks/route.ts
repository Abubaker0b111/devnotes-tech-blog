import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, serverError } from "@/lib/api";
import { postListSelect } from "@/lib/posts";

// GET /api/me/bookmarks – logged in. Only the current user's own bookmarks.
export async function GET() {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const posts = await prisma.post.findMany({
      where: { bookmarkedByIds: { has: user.id }, published: true },
      orderBy: { createdAt: "desc" },
      select: postListSelect,
    });
    return NextResponse.json(posts);
  } catch (error) {
    return serverError(error);
  }
}
