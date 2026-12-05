"use client";

import Button from "./Button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry: () => void;
}

// Shown by every error.tsx. It never prints the real error or a stack trace.
export default function ErrorState({
  title = "Something went wrong",
  message = "We could not load this page. Please try again in a moment.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <p className="text-5xl font-bold text-cyan-700">Oops</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 max-w-md text-slate-600">{message}</p>
      <div className="mt-6 flex gap-3">
        <Button label="Try again" onClick={onRetry} />
        <Button label="Go home" href="/" variant="secondary" />
      </div>
    </div>
  );
}
