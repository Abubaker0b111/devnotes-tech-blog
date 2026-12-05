import { NextResponse } from "next/server";
import { jsonError, readJson, requireApiUser, serverError } from "@/lib/api";
import { createPost, listPublishedPosts } from "@/lib/posts";
import { fieldErrors, postQuerySchema, postSchema } from "@/lib/validation";

// GET /api/posts?q=react&tag=CSS&sort=newest&page=1&limit=6 – public list with search, filter and pagination.
export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = postQuerySchema.parse(params);
    const result = await listPublishedPosts(query);
    return NextResponse.json(result);
  } catch (error) {
    return serverError(error);
  }
}

// POST /api/posts – AUTHOR or ADMIN only. Creates a post owned by the logged-in user.
export async function POST(request: Request) {
  try {
    const { user, response } = await requireApiUser(["AUTHOR", "ADMIN"]);
    if (response) return response;

    const body = await readJson(request);
    const parsed = postSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return jsonError("Invalid input.", 400, fieldErrors(parsed.error));
    }

    const post = await createPost(user.id, parsed.data);
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
