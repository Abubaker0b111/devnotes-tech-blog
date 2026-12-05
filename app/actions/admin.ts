"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formValue } from "@/lib/form-state";
import { isObjectId, roleSchema } from "@/lib/validation";

export async function changeRoleAction(formData: FormData): Promise<void> {
  // Server-side check – hiding the admin pages in the UI is not enough.
  const admin = await requireRole(["ADMIN"], "/admin/users");
  const userId = formValue(formData, "userId");
  const parsed = roleSchema.safeParse({ role: formValue(formData, "role") });
  if (!isObjectId(userId) || !parsed.success || userId === admin.id) return;

  await prisma.user.update({ where: { id: userId }, data: { role: parsed.data.role } });
  revalidatePath("/admin/users");
}

export async function toggleMessageReadAction(formData: FormData): Promise<void> {
  await requireRole(["ADMIN"], "/admin/messages");
  const id = formValue(formData, "messageId");
  if (!isObjectId(id)) return;

  const message = await prisma.contactMessage.findUnique({ where: { id }, select: { isRead: true } });
  if (!message) return;
  await prisma.contactMessage.update({ where: { id }, data: { isRead: !message.isRead } });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireRole(["ADMIN"], "/admin/messages");
  const id = formValue(formData, "messageId");
  if (!isObjectId(id)) return;

  await prisma.contactMessage.deleteMany({ where: { id } });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
