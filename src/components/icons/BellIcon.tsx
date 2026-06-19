interface BellIconProps {
  className?: string;
}

export function BellIcon({ className }: BellIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="13" r="7" />
      <path d="M12 13V9" />
      <path d="M12 13L15 15" />
      <path d="M5 4L3 6" />
      <path d="M19 4L21 6" />
    </svg>
  );
}
