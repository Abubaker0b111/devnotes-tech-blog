import Link from "next/link";

type DashLink = { href: string; label: string };

interface DashboardNavProps {
  title: string;
  links: DashLink[];
}

export default function DashboardNav({ title, links }: DashboardNavProps) {
  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-4 md:w-56 md:shrink-0">
      <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</p>
      <ul className="flex flex-wrap gap-2 md:flex-col md:gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-cyan-700">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
