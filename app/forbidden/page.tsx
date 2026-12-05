import type { Metadata } from "next";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Access Denied | DevNotes",
  description: "You do not have permission to open this page.",
};

export default function ForbiddenPage() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="text-6xl font-bold text-red-600">403</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Access denied</h1>
      <p className="mt-2 text-slate-600">Your account does not have permission to open this page.</p>
      <div className="mt-6 flex gap-3">
        <Button label="Go to dashboard" href="/dashboard" />
        <Button label="Home" href="/" variant="secondary" />
      </div>
    </div>
  );
}
