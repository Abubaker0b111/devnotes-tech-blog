"use client";

import ErrorState from "@/components/ErrorState";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Could not load your dashboard" onRetry={reset} />;
}
