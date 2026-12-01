import { Navigate, Outlet } from "react-router-dom";
import useCurrentUser from "@/hooks/useCurrentUser";
import AppLayout from "@/components/layout/AppLayout";
export default function ProtectedLayout() {
  const { isLoading, isAuthenticated, error } = useCurrentUser();
  if (isLoading)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f5ef] text-sm text-[#777b6a]">
        Preparing your workspace…
      </div>
    );
  if (!isAuthenticated)
    return (
      <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
    );
  if (error)
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="font-semibold">We couldn't load your profile.</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  return <AppLayout />;
}
