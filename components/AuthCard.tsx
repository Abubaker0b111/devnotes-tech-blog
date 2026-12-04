import Link from "next/link";

interface AuthCardProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  children: React.ReactNode;
}

export default function AuthCard({ title, subtitle, footerText, footerLinkLabel, footerHref, children }: AuthCardProps) {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">{subtitle}</p>
      {children}
      <p className="mt-6 text-center text-sm text-slate-600">
        {footerText}{" "}
        <Link href={footerHref} className="font-semibold text-cyan-700 hover:underline">
          {footerLinkLabel}
        </Link>
      </p>
    </div>
  );
}
