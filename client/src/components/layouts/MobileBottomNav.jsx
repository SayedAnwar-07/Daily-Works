import { NavLink } from "react-router-dom";

import { mobileNavigation } from "@/lib/appNavigation";
import { cn } from "@/lib/utils";

export default function MobileBottomNav() {
  return (
    // Outer wrapper floats the bar above the content and respects the
    // iPhone home indicator. It ignores touches so only the bar is tappable.
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)",
      }}
    >
      <nav
        aria-label="Mobile navigation"
        className="
          pointer-events-auto mx-auto max-w-md
          rounded-3xl border border-border
          bg-card/90 p-1.5
          shadow-hover backdrop-blur-xl
        "
      >
        <ul className="grid grid-cols-4 gap-1">
          {mobileNavigation.map(({ to, mobileLabel, icon: Icon, end }) => (
            <li key={to} className="min-w-0">
              <NavLink
                to={to}
                end={end}
                className="group flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {({ isActive }) => (
                  <>
                    {/* Only the icon gets the lime highlight */}
                    <span
                      className={cn(
                        "grid h-8 w-14 place-items-center rounded-full transition-colors duration-200",
                        "group-active:scale-95",
                        isActive
                          ? "bg-brand text-ink"
                          : "text-muted-foreground group-hover:bg-secondary group-hover:text-foreground",
                      )}
                    >
                      <Icon size={22} strokeWidth={isActive ? 2.3 : 1.8} />
                    </span>

                    <span
                      className={cn(
                        "max-w-full truncate text-[11px] leading-none transition-colors",
                        isActive
                          ? "font-semibold text-foreground"
                          : "font-medium text-muted-foreground",
                      )}
                    >
                      {mobileLabel}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
