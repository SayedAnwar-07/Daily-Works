import { NavLink } from "react-router-dom";

import { appNavigation } from "@/lib/appNavigation";
import { cn } from "@/lib/utils";

export default function SidebarNavigation() {
  return (
    <div>
      <p className="mb-2 px-3 text-xs font-semibold text-muted-foreground">
        Workspace
      </p>

      <nav aria-label="Main navigation">
        <ul className="space-y-0.5">
          {appNavigation.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary font-semibold text-primary-foreground"
                      : "font-medium text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.25 : 1.9}
                      className="shrink-0"
                    />
                    <span className="truncate">{label}</span>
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
