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
          border: "1px solid hsl(var(--border))",
          borderRadius: "0.375rem",
          background: "hsl(var(--background))",
          color: "hsl(var(--foreground))",
        },
      }}
    />
  </React.StrictMode>,
);
