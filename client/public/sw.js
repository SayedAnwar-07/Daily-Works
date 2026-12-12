/* ==================================================
   DAILY LIFE TRACK - PUSH NOTIFICATION SERVICE WORKER
================================================== */

// --------------------------------------------------
// ACTIVATE NEW SERVICE WORKER IMMEDIATELY
// --------------------------------------------------

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

// --------------------------------------------------
// RECEIVE PUSH NOTIFICATION
// --------------------------------------------------

self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      let data = {};

      try {
        data = event.data ? event.data.json() : {};
      } catch {
        data = {
          title: "Daily Life Track",
          body: event.data?.text() || "You have an upcoming task.",
        };
      }

      const notificationData = {
        title: data.title || "Daily Life Reminder",
        body: data.body || "You have an upcoming task.",

        taskId: data.taskId || null,
        alarmType: data.alarmType || null,
        minutesBefore: data.minutesBefore || null,

        ringtone: data.ringtone || "alarm",
        url: data.url || "/",
      };

      // 1. ALWAYS SHOW NATIVE NOTIFICATION.
      await self.registration.showNotification(notificationData.title, {
        body: notificationData.body,

        icon: "/favicon-180x180.png",
        badge: "/favicon-32x32.png",

        tag: `task-alarm-${notificationData.taskId}-${notificationData.alarmType}`,

        renotify: true,
        silent: false,
        requireInteraction: true,

        data: notificationData,
      });

      // 2. FIND OPEN APPLICATION TABS.
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      // No open application means native notification only.
      if (!windows.length) {
        return;
      }

      // 3. PREFER THE FOCUSED TAB.
      // Otherwise use an existing application tab.
      const targetClient =
        windows.find((client) => client.focused) ||
        windows.find((client) => client.visibilityState === "visible") ||
        windows[0];

      // 4. SEND ALARM TO REACT APPLICATION.
      targetClient.postMessage({
        type: "TASK_ALARM_RECEIVED",
        payload: notificationData,
      });
    })(),
  );
});

// --------------------------------------------------
// NOTIFICATION CLICK
// --------------------------------------------------

self.addEventListener("notificationclick", (event) => {
  const notificationData = event.notification.data || {};

  event.notification.close();

  event.waitUntil(
    (async () => {
      const targetUrl = new URL(
        notificationData.url || "/",
        self.location.origin,
      );

      if (targetUrl.origin !== self.location.origin) {
        return;
      }

      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of windows) {
        if ("focus" in client) {
          await client.focus();

          if ("navigate" in client) {
            await client.navigate(targetUrl.href);
          }

          return;
        }
      }

      await self.clients.openWindow(targetUrl.href);
    })(),
  );
});

// --------------------------------------------------
// SERVICE WORKER ACTIVATION
// --------------------------------------------------

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
