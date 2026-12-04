interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  type?: "text" | "email" | "password" | "textarea";
  defaultValue?: string;
  rows?: number;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
}

export function inputClass(hasError: boolean): string {
  const border = hasError ? "border-red-500" : "border-slate-300";
  return `w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-cyan-600 focus:outline-none ${border}`;
}

export default function FormField({
  id,
  label,
  error,
  type = "text",
  defaultValue,
  rows = 4,
  placeholder,
  hint,
  autoComplete,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {type === "textarea" ? (
        <textarea
          id={id}
          name={id}
          rows={rows}
          defaultValue={defaultValue}
          placeholder={placeholder}
          aria-invalid={!!error}
          className={inputClass(!!error)}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className={inputClass(!!error)}
        />
      )}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
