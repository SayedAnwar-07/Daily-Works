import { Navigate, Link } from "react-router-dom";

import useCurrentUser from "@/hooks/useCurrentUser";
import AppLayout from "@/layout/AppLayout";
import WaterFillLoader from "@/components/common/WaterFillLoader";

export default function ProtectedLayout() {
  const { isLoading, isAuthenticated, error, requiresRegistration } =
    useCurrentUser();

  if (isLoading) {
    return <WaterFillLoader />;
  }

  if (requiresRegistration) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h2 className="text-xl font-bold">Registration Required</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Your Clerk account exists, but you haven't registered with Daily
            Life Track.
          </p>

          <Link
            to="/complete-registration"
            className="mt-5 inline-flex rounded-md bg-[#647746] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Complete Registration
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="font-semibold">We couldn't load your profile.</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  return <AppLayout />;
}
