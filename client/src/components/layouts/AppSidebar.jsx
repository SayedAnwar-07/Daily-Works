import { Sparkles, Quote } from "lucide-react";

import SidebarNavigation from "./SidebarNavigation";
import SidebarProfile from "./SidebarProfile";

import { getDailyQuote } from "@/lib/dailyQuotes";

export default function AppSidebar({ user }) {
  return (
    <aside
      className="
        fixed inset-y-0 left-0 z-30
        hidden w-64 flex-col
        border-r border-sidebar-border
        bg-sidebar lg:flex
      "
    >
      {/* BRAND HEADER */}
      <div className="shrink-0 px-5 pb-6 pt-7">
        <div className="flex items-center gap-3">
          {/* LOGO */}
          <div
            className="
              grid size-10 shrink-0
              place-items-center rounded-xl
              bg-brand text-black
              shadow-sm
            "
          >
            <Sparkles size={21} strokeWidth={2.2} />
          </div>

          {/* BRAND TEXT */}
          <div className="min-w-0">
            <h1
              className="
                truncate text-[15px]
                font-bold tracking-tight
                text-sidebar-foreground
              "
            >
              Daily Life Track
            </h1>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Make every day count
            </p>
          </div>
        </div>
      </div>

      {/* SUBTLE DIVIDER */}
      <div className="mx-5 border-t border-sidebar-border" />

      {/* NAVIGATION */}
      <div
        className="
          min-h-0 flex-1 overflow-y-auto
          px-3 py-5
          [scrollbar-width:thin]
        "
      >
        <SidebarNavigation />
      </div>

      {/* SIDEBAR FOOTER */}
      <div
        className="
          shrink-0 space-y-4
          border-t border-sidebar-border
          bg-sidebar px-4 pb-5 pt-4
        "
      >
        {/* DAILY REMINDER */}
        <div
          className="
            relative overflow-hidden
            rounded-xl border border-brand/20
            bg-brand-soft p-3.5
          "
        >
          {/* HEADER */}
          <div className="mb-2.5 flex items-center gap-2">
            <div
              className="
                grid size-7 place-items-center
                rounded-lg bg-brand
                text-black
              "
            >
              <Sparkles size={14} />
            </div>

            <span
              className="
                text-[10px] font-bold
                uppercase tracking-[0.1em]
                text-foreground
              "
            >
              Daily inspiration
            </span>
          </div>

          {/* QUOTE */}
          <div className="flex items-start gap-2">
            <Quote size={15} className="mt-0.5 shrink-0 text-brand-dark" />

            <p
              className="
                text-xs font-medium
                leading-[1.65] text-foreground
              "
            >
              {getDailyQuote()}
            </p>
          </div>
        </div>

        {/* PROFILE */}
        <SidebarProfile user={user} />

        {/* FOOTER TEXT */}
        <p
          className="
            pt-1 text-center
            text-[10px] font-medium
            tracking-wide text-muted-foreground
          "
        >
          Your daily life, organized.
        </p>
      </div>
    </aside>
  );
}
