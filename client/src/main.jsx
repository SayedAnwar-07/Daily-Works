import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import router from "@/routes";
import "@/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />

    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          border: "1px solid var(--border)",
          borderRadius: "12px",
          background: "var(--card)",
          color: "var(--foreground)",
          fontFamily: "var(--font-sans)",
          fontSize: "14px",
          boxShadow: "0 4px 16px rgba(36, 37, 31, 0.06)",
        },
        success: {
          iconTheme: {
            primary: "#8fa64a",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#dc5555",
            secondary: "#ffffff",
          },
        },
      }}
    />
  </React.StrictMode>,
);
