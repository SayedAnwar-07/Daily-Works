import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useClerk } from "@clerk/react";

import {
  ChevronRight,
  LogOut,
  Sparkles,
  UserRound,
  Ellipsis,
} from "lucide-react";

export default function SidebarProfile({ user }) {
  const [open, setOpen] = useState(false);
  const profileRef = useRef(null);
  const { signOut } = useClerk();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Welcome";

  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddress ||
    user?.email ||
    "";

  useEffect(() => {
    function handleOutsideClick(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = async () => {
    setOpen(false);

    await signOut({
      redirectUrl: "/sign-in",
    });
  };

  return (
    <div ref={profileRef} className="relative">
      {/* PROFILE CARD */}

      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-secondary">
        <div className="size-10 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-bold text-foreground">
              {fullName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-foreground">
            {fullName}
          </p>

          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Make today count.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Open account menu"
          aria-expanded={open}
          aria-haspopup="menu"
          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Ellipsis size={19} />
        </button>
      </div>

      {/* PROFILE MENU */}

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-xl"
        >
          <div className="border-b border-border p-3">
            <div className="flex items-center gap-2">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-foreground">
                <UserRound size={17} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {fullName}
                </p>

                {email && (
                  <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                    {email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs text-muted-foreground">
            <Sparkles size={15} />
            <span>Daily Life Track</span>
          </div>

          <div className="my-1 border-t border-border" />

          <Link
            role="menuitem"
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium text-foreground hover:bg-secondary"
          >
            <UserRound size={15} />
            Edit Profile
          </Link>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
          >
            <span className="flex items-center gap-2.5">
              <LogOut size={15} />
              Sign out
            </span>

            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
