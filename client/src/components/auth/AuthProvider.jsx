import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@clerk/react";
import { useLocation } from "react-router-dom";

import useApi from "@/hooks/useApi";
import { getCurrentUser } from "@/services/auth.service";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();
  const api = useApi();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requiresRegistration, setRequiresRegistration] = useState(false);

  const refreshUser = useCallback(async () => {
    const response = await getCurrentUser(api);

    setUser(response.user);
    setError(null);
    setRequiresRegistration(false);

    return response.user;
  }, [api]);

  useEffect(() => {
    let isMounted = true;

    const initializeUser = async () => {
      if (!isLoaded) return;

      if (!isSignedIn) {
        setUser(null);
        setError(null);
        setRequiresRegistration(false);
        setIsLoading(false);
        return;
      }

      // Registration page must not check /me
      if (location.pathname === "/complete-registration") {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      setRequiresRegistration(false);

      try {
        const response = await getCurrentUser(api);

        if (isMounted) {
          setUser(response.user);
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);

          if (error.response?.status === 404) {
            setRequiresRegistration(true);
            setError("Your account is not registered.");
          } else {
            setError(
              error.response?.data?.message ||
                "Unable to retrieve user profile.",
            );
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeUser();

    return () => {
      isMounted = false;
    };
  }, [isLoaded, isSignedIn, api, location.pathname]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      error,
      requiresRegistration,
      isAuthenticated: Boolean(isSignedIn && user),
      refreshUser,
    }),
    [user, isLoading, error, requiresRegistration, isSignedIn, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
