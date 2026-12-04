import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";

type NavLink = {
  href: string;
  label: string;
};

interface NavbarProps {
  siteName: string;
  links: NavLink[];
  user: { name: string; role: "USER" | "AUTHOR" | "ADMIN" } | null;
}

export default function Navbar({ siteName, links, user }: NavbarProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="text-xl font-bold text-slate-900">
          {siteName}
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <ul className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-cyan-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {user ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Link href="/dashboard" className="font-medium text-slate-600 hover:text-cyan-700">
                Dashboard
              </Link>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="font-medium text-slate-600 hover:text-cyan-700">
                  Admin
                </Link>
              )}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                {user.name} · {user.role}
              </span>
              <form action={logoutAction}>
                <button type="submit" className="font-semibold text-red-600 hover:underline">
                  Log out
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm">
              <Link href="/login" className="font-medium text-slate-600 hover:text-cyan-700">
                Log in
              </Link>
              <Link href="/register" className="rounded-lg bg-cyan-700 px-4 py-2 font-semibold text-white hover:bg-cyan-800">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
