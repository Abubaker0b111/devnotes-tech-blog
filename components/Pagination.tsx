import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string>;
}

export default function Pagination({ page, totalPages, basePath, params }: PaginationProps) {
  if (totalPages <= 1) return null;

  function hrefFor(target: number): string {
    const search = new URLSearchParams(params);
    if (target > 1) search.set("page", String(target));
    else search.delete("page");
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const linkClass = "rounded-lg border px-3 py-1.5 text-sm";

  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={`${linkClass} border-slate-300 bg-white hover:bg-slate-100`}>
          ← Prev
        </Link>
      )}
      {pages.map((n) => (
        <Link
          key={n}
          href={hrefFor(n)}
          aria-current={n === page ? "page" : undefined}
          className={`${linkClass} ${n === page ? "border-cyan-700 bg-cyan-700 text-white" : "border-slate-300 bg-white hover:bg-slate-100"}`}
        >
          {n}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={`${linkClass} border-slate-300 bg-white hover:bg-slate-100`}>
          Next →
        </Link>
      )}
    </nav>
  );
}
