import { useMemo } from "react";
import { useAuth } from "@clerk/react";

import axios from "axios";

export default function useApi() {
  const { getToken } = useAuth();

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 15000,
    });

    // Automatically attach Clerk session token
    instance.interceptors.request.use(
      async (config) => {
        const token = await getToken();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
      (error) => Promise.reject(error),
    );

    return instance;
  }, [getToken]);

  return api;
}
