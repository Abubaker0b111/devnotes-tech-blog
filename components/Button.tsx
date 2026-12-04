import Link from "next/link";

interface ButtonProps {
  label: string;
  href?: string;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "danger";
  size?: "md" | "sm";
  disabled?: boolean;
  onClick?: () => void;
}

const variants = {
  primary: "bg-cyan-700 text-white hover:bg-cyan-800",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({
  label,
  href,
  type = "button",
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
}: ButtonProps) {
  const padding = size === "sm" ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm";
  const classes = `inline-block rounded-lg font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${padding} ${variants[variant]}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {label}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {label}
    </button>
  );
}
