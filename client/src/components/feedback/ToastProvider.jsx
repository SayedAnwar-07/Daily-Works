import { Toaster } from "react-hot-toast";
export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          border: "1px solid #e1e2d9",
          borderRadius: "14px",
          background: "#fffef9",
          color: "#24251f",
        },
      }}
    />
  );
}
