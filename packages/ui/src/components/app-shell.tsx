import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";

export interface AppShellNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Defaults to prefix-match against the current pathname. */
  matchExact?: boolean;
}

export interface AppShellNavSection {
  label?: string;
  items: AppShellNavItem[];
}

export interface AppShellProps {
  brandName: string;
  brandLogoUrl?: string | null;
  navSections: AppShellNavSection[];
  headerActions?: ReactNode;
  children: ReactNode;
}

/**
 * Shared layout shell (sidebar nav + topbar + content well) reused by both
 * the Platform Console and the Organization Portal. Each app supplies its
 * own nav sections and header actions (org switcher, user menu, ...).
 */
export function AppShell({ brandName, brandLogoUrl, navSections, headerActions, children }: AppShellProps) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-background md:flex">
        <div className="flex h-14 items-center gap-2 border-b px-4">
          {brandLogoUrl ? (
            <img src={brandLogoUrl} alt="" className="size-6 rounded" />
          ) : (
            <div className="size-6 rounded bg-primary" aria-hidden />
          )}
          <span className="truncate font-semibold">{brandName}</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navSections.map((section, sectionIndex) => (
            <div key={section.label ?? sectionIndex} className={sectionIndex > 0 ? "mt-6" : undefined}>
              {section.label ? (
                <p className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {section.label}
                </p>
              ) : null}
              <ul className="flex flex-col gap-0.5">
                {section.items.map((item) => {
                  const isActive = item.matchExact
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-end gap-3 border-b bg-background px-4">
          {headerActions}
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
