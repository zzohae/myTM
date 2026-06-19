import { AddItemButton } from "@/components/layout/AddItemButton";
import { AppNav } from "@/components/layout/AppNav";
import { SettingsButton } from "@/components/theme/SettingsButton";
import Link from "next/link";

export function AppHeader() {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/" className="shrink-0">
          <h1 className="theme-body-text tracking-tight">
            뭐해야됨
          </h1>
        </Link>
        <AppNav />
      </div>
      <div className="flex items-center gap-2">
        <SettingsButton />
        <AddItemButton />
      </div>
    </header>
  );
}