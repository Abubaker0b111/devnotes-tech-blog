import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, serverError } from "@/lib/api";
import { fieldErrors, registerSchema } from "@/lib/validation";

// POST /api/register – public. Creates a USER account with a bcrypt-hashed password.
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const parsed = registerSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const user = await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 10), role: "USER" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
