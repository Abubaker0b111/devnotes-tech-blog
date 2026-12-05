import DashboardNav from "@/components/DashboardNav";
import { canWritePosts, requireUser } from "@/lib/session";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  // Second check after the proxy: the session must be valid and the user must still exist.
  const user = await requireUser("/dashboard");

  const links = [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/bookmarks", label: "My bookmarks" },
    { href: "/dashboard/comments", label: "My comments" },
  ];
  if (canWritePosts(user.role)) {
    links.push({ href: "/dashboard/posts", label: "My posts" }, { href: "/dashboard/posts/new", label: "Write a post" });
  }
  if (user.role === "ADMIN") {
    links.push({ href: "/admin", label: "Admin area" });
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <DashboardNav title={`${user.role.toLowerCase()} dashboard`} links={links} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
