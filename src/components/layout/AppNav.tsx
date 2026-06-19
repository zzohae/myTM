"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "일정", exact: true },
  { href: "/folders", label: "폴더" },
  { href: "/memo", label: "메모장" },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="메인 메뉴" className="flex items-center gap-1 text-sm">
      {NAV_ITEMS.map((item, index) => {
        const active = isActive(
          pathname,
          item.href,
          "exact" in item ? item.exact : undefined,
        );
        return (
          <span key={item.href} className="flex items-center gap-1">
            {index > 0 && (
              <span className="theme-body-separator select-none" aria-hidden="true">
                |
              </span>
            )}
            <Link
              href={item.href}
              className={
                active
                  ? "theme-accent-text font-semibold"
                  : "theme-body-text-muted font-medium"
              }
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
