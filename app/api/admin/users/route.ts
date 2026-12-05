import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, serverError } from "@/lib/api";

// GET /api/admin/users?role=AUTHOR – ADMIN only. Password hashes are never selected.
export async function GET(request: Request) {
  try {
    const { response } = await requireApiUser(["ADMIN"]);
    if (response) return response;

    const role = new URL(request.url).searchParams.get("role");
    const validRole = role === "USER" || role === "AUTHOR" || role === "ADMIN" ? role : undefined;

    const users = await prisma.user.findMany({
      where: validRole ? { role: validRole } : undefined,
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { posts: true, comments: true } },
      },
    });
    return NextResponse.json(users);
  } catch (error) {
    return serverError(error);
  }
}
