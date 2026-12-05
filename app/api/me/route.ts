import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, serverError } from "@/lib/api";

// GET /api/me – logged in. The current user's profile (no password hash).
export async function GET() {
  try {
    const { user, response } = await requireApiUser();
    if (response) return response;

    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        bio: true,
        createdAt: true,
        _count: { select: { posts: true, comments: true } },
      },
    });
    return NextResponse.json(profile);
  } catch (error) {
    return serverError(error);
  }
}
