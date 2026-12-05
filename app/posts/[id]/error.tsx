"use client";

import ErrorState from "@/components/ErrorState";

export default function PostError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Could not load this post" message="Something went wrong while loading the post. Please try again." onRetry={reset} />;
}
