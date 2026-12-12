import { Quote } from "lucide-react";

import SidebarNavigation from "./SidebarNavigation";
import SidebarProfile from "./SidebarProfile";

import { getDailyQuote } from "@/lib/dailyQuotes";

import logo from "../../../public/favicon-180x180.png";

export default function AppSidebar({ user }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      {/* BRAND */}
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-sidebar-border px-5">
        <img
          src={logo}
          alt=""
          className="size-9 shrink-0 rounded-lg object-contain"
        />

        <div className="min-w-0 leading-tight">
          <h1 className="truncate text-[15px] font-bold tracking-tight text-sidebar-foreground">
            Daily Life Track
          </h1>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            Make every day count
          </p>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <SidebarNavigation />
      </div>

      {/* FOOTER */}
      <div className="shrink-0 space-y-3 border-t border-sidebar-border p-3">
        {/* DAILY QUOTE */}
        <figure className="rounded-xl bg-brand-soft p-3.5">
          <figcaption className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Quote size={13} className="text-brand-dark" />
            Today&rsquo;s thought
          </figcaption>

          <blockquote className="text-[13px] leading-relaxed text-foreground">
            {getDailyQuote()}
          </blockquote>
        </figure>

        {/* PROFILE */}
        <SidebarProfile user={user} />
      </div>
    </aside>
  );
}
