import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@clerk/react";

import useApi from "@/hooks/useApi";

import { syncCurrentUser, getCurrentUser } from "@/services/auth.service";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const { isLoaded, isSignedIn } = useAuth();

  const api = useApi();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refresh user profile from MongoDB
  const refreshUser = useCallback(async () => {
    try {
      const response = await getCurrentUser(api);

      setUser(response.user);
      setError(null);

      return response.user;
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to retrieve user profile.",
      );

      throw error;
    }
  }, [api]);

  // Automatically synchronize user after Clerk authentication
  useEffect(() => {
    let isMounted = true;

    const initializeUser = async () => {
      if (!isLoaded) {
        return;
      }

      if (!isSignedIn) {
        setUser(null);
        setError(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await syncCurrentUser(api);

        if (isMounted) {
          setUser(response.user);
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);

          setError(
            error.response?.data?.message ||
              "Unable to synchronize user profile.",
          );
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
  }, [isLoaded, isSignedIn, api]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      error,
      isAuthenticated: Boolean(isSignedIn && user),
      refreshUser,
    }),
    [user, isLoading, error, isSignedIn, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
