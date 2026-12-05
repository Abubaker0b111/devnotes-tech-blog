import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { changeRoleAction } from "@/app/actions/admin";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Users | Admin | DevNotes",
  description: "View users and change their roles.",
};

const roles = ["USER", "AUTHOR", "ADMIN"] as const;

export default async function AdminUsersPage() {
  const admin = await requireRole(["ADMIN"], "/admin/users");
  // select picks safe fields only – the password hash is never loaded here.
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { posts: true, comments: true } } },
  });

  return (
    <div>
      <PageHeader title="Users & Roles" subtitle="Promote readers to authors or admins. You cannot change your own role." />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-slate-100 text-xs text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Posts / Comments</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3 text-slate-600">
                  {user._count.posts} / {user._count.comments}
                </td>
                <td className="px-4 py-3">
                  {user.id === admin.id ? (
                    <span className="text-xs font-semibold text-slate-500">{user.role} (you)</span>
                  ) : (
                    <form action={changeRoleAction} className="flex items-center gap-2">
                      <input type="hidden" name="userId" value={user.id} />
                      <select name="role" defaultValue={user.role} aria-label={`Role for ${user.name}`} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs">
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      <SubmitButton label="Save" pendingLabel="..." size="sm" variant="secondary" />
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
