import { useMemo } from "react";
import { useAuth } from "@clerk/react";
import axios from "axios";

export default function useApi() {
  const { getToken } = useAuth();

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      timeout: 15000,
    });

    instance.interceptors.request.use(
      async (config) => {
        const token = await getToken();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Let the browser/Axios set the correct
        // multipart boundary when uploading files.
        if (config.data instanceof FormData) {
          config.headers.setContentType(undefined);
        }

        return config;
      },
      (error) => Promise.reject(error),
    );

    return instance;
  }, [getToken]);

  return api;
}
