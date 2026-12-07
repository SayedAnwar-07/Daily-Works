import { Outlet } from "react-router-dom";

import AppSidebar from "@/components/layouts/AppSidebar";
import MobileHeader from "@/components/layouts/MobileHeader";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";

import AlarmManager from "@/components/notifications/AlarmManager";

import useCurrentUser from "@/hooks/useCurrentUser";

export default function AppLayout() {
  const { user } = useCurrentUser();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* GLOBAL ALARM */}
      <AlarmManager />

      {/* DESKTOP SIDEBAR */}
      <AppSidebar user={user} />

      {/* MAIN APPLICATION */}
      <div className="min-h-screen lg:pl-64">
        {/* MOBILE HEADER */}
        <MobileHeader user={user} />

        {/* PAGE CONTENT */}
        <main
          className="
            mx-auto
            min-h-screen
            w-full
            max-w-[1600px]
            px-4
            pt-6
            pb-[calc(100px+env(safe-area-inset-bottom))]
            sm:px-6
            sm:pt-8
            lg:px-9
            lg:py-9
          "
        >
          <Outlet />
        </main>
      </div>

      {/* STICKY MOBILE NAVIGATION */}
      <MobileBottomNav />
    </div>
  );
}
