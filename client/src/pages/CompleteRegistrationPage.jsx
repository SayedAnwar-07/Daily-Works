import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";

import useApi from "@/hooks/useApi";
import { syncCurrentUser } from "@/services/auth.service";

export default function CompleteRegistrationPage() {
  const api = useApi();
  const navigate = useNavigate();

  const { isLoaded, isSignedIn } = useAuth();

  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      navigate("/sign-up", { replace: true });
      return;
    }

    let cancelled = false;

    const register = async () => {
      try {
        await syncCurrentUser(api);

        if (!cancelled) {
          navigate("/", { replace: true });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Registration failed. Please try again.",
          );
        }
      }
    };

    register();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, api, navigate]);

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="text-center">
        {error ? (
          <div>
            <p className="font-semibold text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-[#647746] px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <p className="text-lg font-semibold">Setting up your account...</p>
            <p className="mt-2 text-sm text-muted-foreground">Please wait.</p>
          </>
        )}
      </div>
    </div>
  );
}
