import { useCallback, useEffect, useState } from "react";
import useApi from "@/hooks/useApi";

const SERVICE_WORKER_PATH = "/sw.js";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export default function usePushNotifications() {
  const api = useApi();
  const [registration, setRegistration] = useState(null);
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      const canUsePush =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      if (!canUsePush) {
        if (active) setSupported(false);
        return;
      }

      try {
        const swRegistration = await navigator.serviceWorker.register(
          SERVICE_WORKER_PATH,
          { scope: "/" },
        );
        await navigator.serviceWorker.ready;

        if (!active) return;

        setSupported(true);
        setRegistration(swRegistration);
        setPermission(Notification.permission);

        const existing = await swRegistration.pushManager.getSubscription();
        if (existing) {
          // Re-sync an existing browser subscription with the signed-in account.
          await api.post("/push-subscriptions", {
            subscription: existing.toJSON(),
            deviceInfo: navigator.userAgent,
          });
          if (active) setSubscribed(true);
        }
      } catch (err) {
        console.error("Push initialization failed:", err);
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not initialize browser notifications.",
          );
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [api]);

  const enablePush = useCallback(async () => {
    if (!supported || !registration) {
      setError("This browser does not support push notifications.");
      return false;
    }

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      setError("VITE_VAPID_PUBLIC_KEY is not configured.");
      return false;
    }

    setLoading(true);
    setError("");

    try {
      let nextPermission = Notification.permission;

      if (nextPermission === "default") {
        nextPermission = await Notification.requestPermission();
      }

      setPermission(nextPermission);

      if (nextPermission !== "granted") {
        throw new Error(
          nextPermission === "denied"
            ? "Notifications are blocked. Allow them in your browser site settings."
            : "Notification permission was not granted.",
        );
      }

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      await api.post("/push-subscriptions", {
        subscription: subscription.toJSON(),
        deviceInfo: navigator.userAgent,
      });

      setSubscribed(true);
      return true;
    } catch (err) {
      console.error("Enable push failed:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not enable push notifications.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [api, registration, supported]);

  return {
    supported,
    permission,
    subscribed,
    loading,
    error,
    enablePush,
  };
}
