import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PostForm from "@/components/PostForm";
import { createPostAction } from "@/app/actions/posts";
import { coverImages } from "@/lib/images";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = {
  title: "Write a Post | DevNotes",
  description: "Create a new DevNotes article.",
};

export default async function NewPostPage() {
  await requireRole(["AUTHOR", "ADMIN"], "/dashboard/posts/new");
  return (
    <div className="max-w-3xl">
      <PageHeader title="Write a Post" subtitle="Fill in the details below. All fields are required." />
      <PostForm
        action={createPostAction}
        images={coverImages}
        submitLabel="Create post"
        initial={{ title: "", excerpt: "", content: "", coverImage: "", tags: "", published: true }}
      />
    </div>
  );
}
