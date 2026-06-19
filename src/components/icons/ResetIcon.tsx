interface ResetIconProps {
  className?: string;
}

export function ResetIcon({ className }: ResetIconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 9.99995H2V3.99995M2 9.99995L6.64 5.63995C8.02091 4.26137 9.81245 3.36892 11.7447 3.09707C13.6769 2.82521 15.6451 3.18868 17.3528 4.13271C19.0605 5.07674 20.4152 6.55019 21.2126 8.33105C22.0101 10.1119 22.2072 12.1037 21.7742 14.0063C21.3413 15.9089 20.3017 17.6193 18.8121 18.8797C17.3226 20.1401 15.4637 20.8823 13.5157 20.9944C11.5677 21.1065 9.63598 20.5825 8.01166 19.5013C6.38734 18.4201 5.15839 16.8403 4.51 14.9999"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
