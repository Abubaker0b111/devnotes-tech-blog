import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serverError } from "@/lib/api";

// GET /api/tags – public. Every tag with the number of published posts using it.
export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, posts: { where: { published: true }, select: { id: true } } },
    });
    return NextResponse.json(tags.map((tag) => ({ id: tag.id, name: tag.name, postCount: tag.posts.length })));
  } catch (error) {
    return serverError(error);
  }
}
