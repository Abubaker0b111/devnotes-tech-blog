import "server-only";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "./auth";
import { prisma } from "./prisma";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
};

/**
 * Reads the session cookie and then loads the user from the database.
 * We use the role stored in the database (not the one in the cookie) so that
 * a role change or a deleted account takes effect straight away.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !/^[a-f\d]{24}$/i.test(id)) return null;

  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, image: true, role: true },
  });
}

/** For Server Components and Server Actions: send logged-out users to /login. */
export async function requireUser(callbackUrl = "/dashboard"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

/** Like requireUser, but also checks the role. Wrong role -> 403 page. */
export async function requireRole(roles: Role[], callbackUrl = "/dashboard"): Promise<CurrentUser> {
  const user = await requireUser(callbackUrl);
  if (!roles.includes(user.role)) {
    redirect("/forbidden");
  }
  return user;
}

export function canWritePosts(role: Role): boolean {
  return role === "AUTHOR" || role === "ADMIN";
}
