import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Dashboard | DevNotes",
  description: "Site statistics and moderation tools.",
};

export default async function AdminPage() {
  await requireRole(["ADMIN"], "/admin");

  const [users, authors, posts, drafts, comments, unread, latestUsers] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "AUTHOR" } }),
    prisma.post.count(),
    prisma.post.count({ where: { published: false } }),
    prisma.comment.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
  ]);

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Only admins can open this area." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Users" value={users} href="/admin/users" />
        <StatCard label="Authors" value={authors} href="/admin/users" />
        <StatCard label="Posts" value={posts} href="/admin/posts" />
        <StatCard label="Drafts" value={drafts} href="/admin/posts" />
        <StatCard label="Comments" value={comments} href="/admin/comments" />
        <StatCard label="Unread messages" value={unread} href="/admin/messages" />
      </div>

      <h2 className="mt-10 mb-4 text-xl font-bold">Newest users</h2>
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {latestUsers.map((user) => (
          <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900">{user.name}</span>
            <span className="text-slate-500">{user.email}</span>
            <span className="text-xs text-slate-500">
              {user.role} · joined {formatDate(user.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
