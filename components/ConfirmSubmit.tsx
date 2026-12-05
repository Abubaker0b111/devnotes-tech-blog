"use client";

import { useFormStatus } from "react-dom";

interface ConfirmSubmitProps {
  label: string;
  message: string;
}

// Client Component: it needs the browser's confirm() dialog and a click handler.
export default function ConfirmSubmit({ label, message }: ConfirmSubmitProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
    >
      {pending ? "Deleting..." : label}
    </button>
  );
}
