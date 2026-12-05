"use client";

import ErrorState from "@/components/ErrorState";

export default function PostsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="Could not load posts" message="The posts could not be loaded right now. Please try again." onRetry={reset} />;
}
