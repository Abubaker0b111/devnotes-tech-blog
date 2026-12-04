interface FormMessageProps {
  error?: string;
  success?: string;
}

export default function FormMessage({ error, success }: FormMessageProps) {
  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
        {success}
      </p>
    );
  }
  return null;
}
