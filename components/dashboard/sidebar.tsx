"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ListChecks, Settings, Zap, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { signout } from "@/app/auth/actions";

const NAV = [
  { href: "/scrape", label: "Scrape", icon: Search },
  { href: "/orders", label: "Orders", icon: ListChecks },
  { href: "/config", label: "Config", icon: Settings },
];

export function Sidebar({ email }: { email?: string }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-[84px] flex-col items-center gap-2 bg-sidebar py-5 text-sidebar-foreground">
      <Link
        href="/scrape"
        className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground"
        title="LeadFlow"
      >
        <Zap className="h-6 w-6" />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-1.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex w-[64px] flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-sidebar-muted hover:bg-white/5 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <form action={signout} className="flex flex-col items-center">
        <button
          type="submit"
          title={email ? `Sign out ${email}` : "Sign out"}
          className="flex w-[64px] flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-medium text-sidebar-muted transition-colors hover:bg-white/5 hover:text-sidebar-foreground"
        >
          <LogOut className="h-5 w-5" />
          Sign out
        </button>
      </form>
    </aside>
  );
}
