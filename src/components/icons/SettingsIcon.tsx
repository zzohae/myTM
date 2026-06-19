interface SettingsIconProps {
  className?: string;
}

export function SettingsIcon({ className }: SettingsIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5 L13.6 2.5 C14.1 2.5 14.5 2.9 14.6 3.4 L14.9 4.8 L16.2 5.3 L17.4 4.4 C17.8 4.1 18.4 4.1 18.8 4.5 L19.9 5.6 C20.3 6 20.3 6.6 20 7 L19.1 8.2 L19.6 9.5 L21 9.8 C21.5 9.9 21.9 10.3 21.9 10.8 L21.9 13.2 C21.9 13.7 21.5 14.1 21 14.2 L19.6 14.5 L19.1 15.8 L20 17 C20.3 17.4 20.3 18 19.9 18.4 L18.8 19.5 C18.4 19.9 17.8 19.9 17.4 19.6 L16.2 18.7 L14.9 19.2 L14.6 20.6 C14.5 21.1 14.1 21.5 13.6 21.5 L10.4 21.5 C9.9 21.5 9.5 21.1 9.4 20.6 L9.1 19.2 L7.8 18.7 L6.6 19.6 C6.2 19.9 5.6 19.9 5.2 19.5 L4.1 18.4 C3.7 18 3.7 17.4 4 17 L4.9 15.8 L4.4 14.5 L3 14.2 C2.5 14.1 2.1 13.7 2.1 13.2 L2.1 10.8 C2.1 10.3 2.5 9.9 3 9.8 L4.4 9.5 L4.9 8.2 L4 7 C3.7 6.6 3.7 6 4.1 5.6 L5.2 4.5 C5.6 4.1 6.2 4.1 6.6 4.4 L7.8 5.3 L9.1 4.8 L9.4 3.4 C9.5 2.9 9.9 2.5 10.4 2.5 Z" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}
