import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import AppSidebar from "@/components/layouts/AppSidebar";
import MobileHeader from "@/components/layouts/MobileHeader";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";

// import AlarmManager from "@/components/notifications/AlarmManager";
import useCurrentUser from "@/hooks/useCurrentUser";

// ONLY page content uses this loading component.
function PageLoader() {
  return (
    <div
      className="
        flex min-h-[50vh] w-full
        items-center justify-center
      "
      role="status"
      aria-label="Loading page"
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="
            size-9 animate-spin rounded-full
            border-[3px] border-brand/25
            border-t-brand-dark
          "
        />

        <p className="text-xs font-medium text-muted-foreground">
          Loading page...
        </p>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { user } = useCurrentUser();

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* GLOBAL ALARM */}
      {/* <AlarmManager /> */}

      {/* PERSISTENT DESKTOP SIDEBAR */}
      <AppSidebar user={user} />

      {/* MAIN APPLICATION */}
      <div className="min-h-dvh lg:pl-64">
        {/* PERSISTENT MOBILE HEADER */}
        <MobileHeader user={user} />

        {/* PAGE CONTENT */}
        <main
          className="
            mx-auto w-full
            max-w-[1600px]
            px-4 pt-6
            pb-[calc(110px+env(safe-area-inset-bottom))]
            sm:px-6 sm:pt-8
            lg:px-9 lg:py-9
          "
        >
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* PERSISTENT MOBILE BOTTOM NAVIGATION */}
      <MobileBottomNav />
    </div>
  );
}
