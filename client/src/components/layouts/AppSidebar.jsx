import { Sparkles } from "lucide-react";

import SidebarNavigation from "./SidebarNavigation";
import SidebarProfile from "./SidebarProfile";

import { getDailyQuote } from "@/lib/dailyQuotes";

export default function AppSidebar({ user }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar px-5 py-6 lg:flex">
      {/* BRAND */}

      <div className="mb-9 flex items-center gap-3 px-2 pt-2">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Sparkles size={21} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-bold tracking-tight text-sidebar-foreground">
            Daily Life Track
          </p>

          <p className="text-xs text-muted-foreground">Make every day count</p>
        </div>
      </div>

      {/* NAVIGATION */}

      <SidebarNavigation />

      {/* SIDEBAR BOTTOM */}

      <div className="mt-auto space-y-5 pt-8">
        {/* DAILY MOTIVATION */}

        <div className="rounded-xl bg-brand-soft p-3">
          <div className="mb-2 flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles size={15} />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-foreground">
              Today's reminder
            </p>
          </div>

          <p className="text-xs font-medium leading-relaxed text-foreground">
            {getDailyQuote()}
          </p>
        </div>

        {/* PROFILE */}

        <SidebarProfile user={user} />

        {/* FOOTER */}

        <p className="text-center text-[10px] text-muted-foreground">
          Your daily life, organized.
        </p>
      </div>
    </aside>
  );
}
