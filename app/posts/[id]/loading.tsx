export default function PostLoading() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mt-4 h-10 w-full animate-pulse rounded bg-slate-200" />
      <div className="mt-6 aspect-video w-full animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-8 flex flex-col gap-3">
        {[1, 2, 3, 4].map((line) => (
          <div key={line} className="h-4 w-full animate-pulse rounded bg-slate-200" />
        ))}
      </div>
    </div>
  );
}
