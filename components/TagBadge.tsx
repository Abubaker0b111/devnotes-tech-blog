import Link from "next/link";

interface TagBadgeProps {
  label: string;
  active?: boolean;
  href?: string;
  onClick?: () => void;
}

export default function TagBadge({ label, active = false, href, onClick }: TagBadgeProps) {
  let colors = "bg-cyan-50 text-cyan-800 border-cyan-200";
  if (active) {
    colors = "bg-cyan-700 text-white border-cyan-700";
  }
  const classes = `rounded-full border px-3 py-1 text-xs font-medium ${colors}`;

  if (href) {
    return (
      <Link href={href} className={`${classes} hover:border-cyan-500`}>
        {label}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={classes}>
        {label}
      </button>
    );
  }

  return <span className={classes}>{label}</span>;
}
