import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { fieldErrors, isObjectId, roleSchema } from "@/lib/validation";

// PATCH /api/admin/users/:id – ADMIN only. Body: { "role": "AUTHOR" }
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const { user, response } = await requireApiUser(["ADMIN"]);
    if (response) return response;

    const { id } = await ctx.params;
    if (!isObjectId(id)) return jsonError("User not found", 404);
    if (id === user.id) return jsonError("You cannot change your own role.", 400);

    const parsed = roleSchema.safeParse((await readJson(request)) ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const target = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!target) return jsonError("User not found", 404);

    const updated = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    return serverError(error);
  }
}
