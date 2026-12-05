import Link from "next/link";

interface StatCardProps {
  label: string;
  value: number;
  href?: string;
}

export default function StatCard({ label, value, href }: StatCardProps) {
  const body = (
    <>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
    </>
  );
  const classes = "block rounded-xl border border-slate-200 bg-white p-5";
  return href ? (
    <Link href={href} className={`${classes} hover:border-cyan-500`}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
