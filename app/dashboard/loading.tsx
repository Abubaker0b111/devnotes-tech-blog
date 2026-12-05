export default function DashboardLoading() {
  return (
    <div>
      <div className="mb-6 h-9 w-56 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="mt-6 h-48 animate-pulse rounded-xl bg-slate-200" />
    </div>
  );
}
