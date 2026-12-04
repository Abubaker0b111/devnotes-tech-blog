"use client";

import { useFormStatus } from "react-dom";
import Button from "./Button";

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "danger";
  size?: "md" | "sm";
}

// Client Component: useFormStatus needs the browser to know when the parent form is submitting.
export default function SubmitButton({ label, pendingLabel = "Saving...", variant, size }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return <Button type="submit" label={pending ? pendingLabel : label} variant={variant} size={size} disabled={pending} />;
}
