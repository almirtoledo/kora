import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="16" height="16" rx="5" fill="currentColor" />
      <rect
        x="22"
        y="2"
        width="16"
        height="16"
        rx="8"
        fill="currentColor"
        opacity="0.68"
      />
      <rect
        x="2"
        y="22"
        width="16"
        height="16"
        rx="8"
        fill="currentColor"
        opacity="0.42"
      />
      <path
        d="M24 30.5 28.5 35 38 22"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Brand({
  href = "/",
  inverse = false,
  compact = false,
}: {
  href?: string;
  inverse?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 rounded-lg focus-ring ${
        inverse ? "text-cream" : "text-ink"
      }`}
      aria-label="Kora — página inicial"
    >
      <BrandMark className="size-8 transition-transform duration-500 group-hover:rotate-6" />
      {!compact && (
        <span className="font-display text-[1.55rem] font-semibold tracking-[-0.07em]">
          kora
        </span>
      )}
    </Link>
  );
}

export function Avatar({
  name,
  color = "clay",
  size = "md",
  online = false,
}: {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join(
      "",
    )
    .toUpperCase();
  const sizes = {
    sm: "size-7 text-[10px]",
    md: "size-9 text-xs",
    lg: "size-12 text-sm",
  };

  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={`${sizes[size]} font-display inline-flex items-center justify-center rounded-full border-2 border-canvas font-semibold text-cream`}
        style={{ backgroundColor: `var(--${color})` }}
        title={name}
      >
        {initials}
      </span>
      {online && (
        <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-canvas bg-moss" />
      )}
    </span>
  );
}
