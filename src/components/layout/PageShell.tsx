import { AppHeader } from "@/components/layout/AppHeader";

interface PageShellProps {
  children: React.ReactNode;
  maxWidth?: "6xl" | "5xl" | "2xl";
}

const MAX_WIDTH_CLASS = {
  "6xl": "max-w-6xl",
  "5xl": "max-w-5xl",
  "2xl": "max-w-2xl",
} as const;

export function PageShell({ children, maxWidth = "6xl" }: PageShellProps) {
  return (
    <main
      className={`mx-auto min-h-dvh px-4 py-5 md:px-6 md:py-8 ${MAX_WIDTH_CLASS[maxWidth]}`}
    >
      <AppHeader />
      {children}
    </main>
  );
}
