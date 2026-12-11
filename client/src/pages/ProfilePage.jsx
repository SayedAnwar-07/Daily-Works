import { useState } from "react";
import { UserProfile, useClerk } from "@clerk/react";
import { LogOut } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProfilePage() {
  const { signOut } = useClerk();

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await signOut({
        redirectUrl: "/sign-in",
      });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl pb-6">
      <h1 className="mb-6 text-2xl font-bold">Account Settings</h1>

      {/* CLERK USER PROFILE */}
      <div className="min-w-0 overflow-x-auto">
        <UserProfile routing="path" path="/profile" />
      </div>

      {/* LOGOUT SECTION */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="
            inline-flex h-9 w-full items-center justify-center
            gap-2 rounded-full border border-red-600
            bg-red-600 px-6 text-sm font-semibold
            text-white shadow-none transition-colors
            hover:border-red-700 hover:bg-red-700 hover:text-white
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-red-600 focus-visible:ring-offset-2
            disabled:pointer-events-none disabled:opacity-50
            sm:w-auto sm:min-w-30
          "
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* LOGOUT CONFIRMATION DIALOG */}
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!loggingOut) setOpen(value);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-2rem)] max-w-sm rounded-2xl p-6"
        >
          <DialogHeader className="text-center sm:text-center">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <LogOut size={23} />
            </div>

            <DialogTitle className="text-center text-xl font-bold">
              Logout Confirmation
            </DialogTitle>

            <DialogDescription className="text-center text-sm">
              Are you sure you want to log out of your account?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {/* CANCEL BUTTON */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={loggingOut}
              className="
                inline-flex h-9 w-full items-center justify-center
                rounded-full border border-black bg-black px-6
                text-sm font-semibold text-white shadow-none
                transition-colors
                hover:border-gray-800 hover:bg-gray-800 hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-black focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                sm:w-auto sm:min-w-30
              "
            >
              Cancel
            </button>

            {/* LOGOUT BUTTON */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="
                inline-flex h-9 w-full items-center justify-center
                gap-2 rounded-full border border-red-600
                bg-red-600 px-6 text-sm font-semibold
                text-white shadow-none transition-colors
                hover:border-red-700 hover:bg-red-700 hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-red-600 focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                sm:w-auto sm:min-w-30
              "
            >
              <LogOut size={15} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
