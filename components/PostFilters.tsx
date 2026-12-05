"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import SearchBar from "./SearchBar";
import SortSelect from "./SortSelect";
import TagBadge from "./TagBadge";

interface PostFiltersProps {
  tags: string[];
  q: string;
  tag: string;
  sort: string;
}

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "shortest", label: "Shortest read" },
  { value: "title", label: "Title (A-Z)" },
];

// Client Component: it keeps the search text in state and reacts to typing, clicks and select changes.
// The filters are saved in the URL (?q=&tag=&sort=) and the Server Component reads them from the database.
export default function PostFilters({ tags, q, tag, sort }: PostFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(q);

  function update(changes: Record<string, string>) {
    const params = new URLSearchParams();
    const next = { q: search, tag, sort, ...changes };
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.tag) params.set("tag", next.tag);
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);
    // Any filter change goes back to page 1.
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    update({ q: search });
  }

  return (
    <div>
      <form onSubmit={handleSubmit} role="search" className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} placeholder="Search posts..." onChange={setSearch} />
        <SortSelect value={sort} options={sortOptions} onChange={(value) => update({ sort: value })} />
        <button type="submit" className="rounded-lg bg-cyan-700 px-5 py-2 text-sm font-semibold text-white hover:bg-cyan-800">
          Search
        </button>
      </form>

      <div className="mb-6 flex flex-wrap gap-2">
        <TagBadge label="All" active={tag === ""} onClick={() => update({ tag: "" })} />
        {tags.map((name) => (
          <TagBadge key={name} label={name} active={tag === name} onClick={() => update({ tag: name })} />
        ))}
      </div>
    </div>
  );
}
