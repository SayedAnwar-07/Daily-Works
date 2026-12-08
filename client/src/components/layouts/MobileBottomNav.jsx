import { NavLink } from "react-router-dom";

import { mobileNavigation } from "@/lib/appNavigation";
import { cn } from "@/lib/utils";

export default function MobileBottomNav() {
  return (
    <div
      className="
        pointer-events-none fixed inset-x-0 bottom-0
        z-40 px-3 lg:hidden
      "
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)",
      }}
    >
      <nav
        aria-label="Mobile navigation"
        className="
          pointer-events-auto mx-auto w-full max-w-md
          rounded-2xl border border-white/15
          bg-brand-secondary p-1.5
          shadow-[0_8px_32px_rgba(0,0,0,0.2)]
        "
      >
        <ul className="grid grid-cols-4 gap-1">
          {mobileNavigation.map(({ to, mobileLabel, icon: Icon, end }) => (
            <li key={to} className="min-w-0">
              <NavLink
                to={to}
                end={end}
                className="
                    group flex min-h-15 w-full
                    flex-col items-center justify-center
                    rounded-xl outline-none
                    transition-transform duration-200
                    active:scale-95
                    focus-visible:ring-2
                    focus-visible:ring-brand
                    focus-visible:ring-offset-2
                    focus-visible:ring-offset-black
                  "
              >
                {({ isActive }) => (
                  <div
                    className={cn(
                      "flex w-full flex-col items-center",
                      "justify-center gap-1.5 rounded-xl",
                      "px-1 py-2 transition-colors duration-200",
                      isActive ? "bg-brand" : "hover:bg-white/10",
                    )}
                  >
                    {/* ICON */}
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center",
                        "transition-colors duration-200",
                        isActive
                          ? "text-black"
                          : "text-white/75 group-hover:text-white",
                      )}
                    >
                      <Icon
                        size={21}
                        strokeWidth={isActive ? 2.3 : 1.9}
                        aria-hidden="true"
                      />
                    </span>

                    {/* LABEL */}
                    <span
                      className={cn(
                        "w-full truncate text-center",
                        "text-[10px] leading-4",
                        "transition-colors duration-200",
                        isActive
                          ? "font-semibold text-black"
                          : "font-medium text-white/70 group-hover:text-white",
                      )}
                    >
                      {mobileLabel}
                    </span>
                  </div>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
