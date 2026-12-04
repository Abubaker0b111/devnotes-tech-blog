import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";
import LoginForm from "@/components/LoginForm";
import { githubLoginAction } from "@/app/actions/auth";
import { isGithubEnabled } from "@/lib/auth";
import { safeCallbackUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Log in | DevNotes",
  description: "Log in to comment on posts, bookmark articles and manage your posts.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams;
  const safeUrl = safeCallbackUrl(callbackUrl, "/dashboard");

  return (
    <AuthCard title="Welcome back" subtitle="Log in with your email and password." footerText="New to DevNotes?" footerLinkLabel="Create an account" footerHref="/register">
      <LoginForm callbackUrl={safeUrl} />
      {isGithubEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
          </div>
          <form action={githubLoginAction}>
            <input type="hidden" name="callbackUrl" value={safeUrl} />
            <button type="submit" className="w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Continue with GitHub
            </button>
          </form>
        </>
      )}
    </AuthCard>
  );
}
