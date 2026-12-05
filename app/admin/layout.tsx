import DashboardNav from "@/components/DashboardNav";
import { requireRole } from "@/lib/session";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Second check after the proxy, using the role stored in the database.
  await requireRole(["ADMIN"], "/admin");

  const links = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/posts", label: "All posts" },
    { href: "/admin/users", label: "Users & roles" },
    { href: "/admin/comments", label: "Comments" },
    { href: "/admin/messages", label: "Messages" },
    { href: "/dashboard", label: "My dashboard" },
  ];

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <DashboardNav title="Admin" links={links} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
