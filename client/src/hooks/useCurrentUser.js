import { useContext } from "react";

import { AuthContext } from "@/components/auth/AuthProvider";

export default function useCurrentUser() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useCurrentUser must be used inside AuthProvider");
  }

  return context;
}
