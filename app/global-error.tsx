"use client";

import "./globals.css";

// Last-resort error page (used if the root layout itself fails). No error details are shown.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center text-slate-900">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-slate-600">Please try again in a moment.</p>
        <button type="button" onClick={reset} className="mt-6 rounded-lg bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white">
          Try again
        </button>
      </body>
    </html>
  );
}
