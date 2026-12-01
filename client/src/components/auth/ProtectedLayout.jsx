import { Navigate } from "react-router-dom";
import useCurrentUser from "@/hooks/useCurrentUser";
import AppLayout from "@/components/layout/AppLayout";
import WaterFillLoader from "@/components/common/WaterFillLoader";

export default function ProtectedLayout() {
  const { isLoading, isAuthenticated, error } = useCurrentUser();

  if (isLoading) {
    return <WaterFillLoader />;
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
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{ from: window.location.pathname }}
      />
    );
  }

  return <AppLayout />;
}
