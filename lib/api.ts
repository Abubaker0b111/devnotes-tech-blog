import "server-only";
import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { getCurrentUser, type CurrentUser } from "./session";

/** Every API error uses the same shape: { "error": "message" } (+ optional field details). */
export function jsonError(message: string, status: number, details?: Record<string, string>) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

type ApiAuthResult = { user: CurrentUser; response?: never } | { user?: never; response: NextResponse };

/** 401 when not logged in, 403 when logged in but the role is not allowed. */
export async function requireApiUser(roles?: Role[]): Promise<ApiAuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { response: jsonError("You must be logged in.", 401) };
  }
  if (roles && !roles.includes(user.role)) {
    return { response: jsonError("You do not have permission to do this.", 403) };
  }
  return { user };
}

/** Reads a JSON body; returns null if the body is missing or not valid JSON. */
export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/** Log the real error on the server, but only send a generic message to the client. */
export function serverError(error: unknown) {
  console.error(error);
  return jsonError("Something went wrong on the server.", 500);
}
