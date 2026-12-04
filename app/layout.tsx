import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { auth } from "@/lib/auth";
import "./globals.css";

// Every page shows live data from the database, so never prerender at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "DevNotes | Tech Blog",
  description: "DevNotes is a tech blog with simple articles on web development, security, DevOps and AI.",
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/posts", label: "Posts" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Only reads the signed session cookie (no database call), so the navbar always renders.
  const session = await auth();
  const user = session?.user ? { name: session.user.name ?? "User", role: session.user.role } : null;

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <Navbar siteName="DevNotes" links={navLinks} user={user} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <Footer siteName="DevNotes" year={2026} />
      </body>
    </html>
  );
}
