"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { BarChart3, BriefcaseBusiness, Download, LayoutDashboard, LogOut, Search, Shield, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Project tracker", icon: BriefcaseBusiness },
  { href: "/people", label: "People tracker", icon: Users },
  { href: "/resources", label: "Resource finder", icon: Search },
  { href: "/admin", label: "Admin", icon: Shield }
];

export function AppShell({
  children,
  user
}: {
  children: React.ReactNode;
  user: {
    name?: string | null;
    email?: string | null;
    role: string;
  };
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-shell text-ink">
      <aside className="fixed inset-y-0 left-0 z-20 w-56 border-r border-line bg-panel max-lg:hidden">
        <div className="border-b border-line px-5 py-6">
          <div className="text-sm font-bold uppercase tracking-[0.2em] text-blue">CCHC</div>
          <div className="mt-1 text-xs text-muted">resource intelligence</div>
        </div>
        <nav className="grid gap-1 p-3">
          <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "focus-ring flex min-h-10 items-center gap-3 rounded-md px-3 text-sm text-muted transition hover:bg-panel-soft hover:text-ink",
                  active && "bg-blue/15 text-ink"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <div className="mb-2 mt-6 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Reports</div>
          <Link
            href="/api/export?type=hours"
            className="focus-ring flex min-h-10 items-center gap-3 rounded-md px-3 text-sm text-muted transition hover:bg-panel-soft hover:text-ink"
          >
            <Download className="h-4 w-4" />
            Export hours
          </Link>
        </nav>
      </aside>
      <div className="lg:pl-56">
        <header className="sticky top-0 z-10 border-b border-line bg-shell/90 px-6 py-4 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <BarChart3 className="h-5 w-5 text-green" />
              <div className="truncate text-sm text-muted">
                Cobbs Creek Healthcare <span className="text-line">/</span>{" "}
                <span className="text-ink">Internal Operations</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right text-xs md:block">
                <div className="font-semibold text-ink">{user.name ?? user.email}</div>
                <div className="uppercase tracking-[0.14em] text-muted">{user.role}</div>
              </div>
              <button
                type="button"
                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-panel-soft text-muted hover:text-ink"
                title="Sign out"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <nav className="mt-4 grid grid-cols-5 gap-2 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "focus-ring flex h-10 items-center justify-center rounded-md border border-line bg-panel text-muted",
                    active && "border-blue/70 bg-blue/15 text-ink"
                  )}
                  title={item.label}
                >
                  <Icon className="h-4 w-4" />
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
