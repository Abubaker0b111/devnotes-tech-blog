import Button from "./Button";

interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({ message, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
      <p>{message}</p>
      {actionLabel && actionHref && (
        <div className="mt-4">
          <Button label={actionLabel} href={actionHref} variant="secondary" />
        </div>
      )}
    </div>
  );
}
