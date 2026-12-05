import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { contactSchema, fieldErrors } from "@/lib/validation";

// GET /api/contact – ADMIN only. All contact messages.
export async function GET() {
  try {
    const { response } = await requireApiUser(["ADMIN"]);
    if (response) return response;

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, subject: true, message: true, isRead: true, createdAt: true },
    });
    return NextResponse.json(messages);
  } catch (error) {
    return serverError(error);
  }
}

// POST /api/contact – public. Saves a contact message.
export async function POST(request: Request) {
  try {
    const parsed = contactSchema.safeParse((await readJson(request)) ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }
    const user = await getCurrentUser();
    const message = await prisma.contactMessage.create({
      data: { ...parsed.data, userId: user?.id ?? null },
      select: { id: true, subject: true, createdAt: true },
    });
    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
