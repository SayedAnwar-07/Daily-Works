import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useClerk } from "@clerk/react";
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

export default function SidebarProfile({ user }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const { signOut } = useClerk();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Welcome";

  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddress ||
    user?.email ||
    "";

  const closeMenu = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Move focus into the menu when it opens
  useEffect(() => {
    if (open) {
      menuRef.current?.querySelector('[role="menuitem"]')?.focus();
    }
  }, [open]);

  // Arrow-key navigation inside the menu
  const handleMenuKeyDown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();

    const items = Array.from(
      menuRef.current?.querySelectorAll('[role="menuitem"]') ?? [],
    );
    if (!items.length) return;

    const index = items.indexOf(document.activeElement);
    const next =
      e.key === "ArrowDown"
        ? (index + 1) % items.length
        : (index - 1 + items.length) % items.length;

    items[next].focus();
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut({ redirectUrl: "/sign-in" });
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {/* TRIGGER — the whole card is one button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open account menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "group flex w-full items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-left",
          "transition-colors hover:bg-secondary",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "bg-secondary",
        )}
      >
        <Avatar user={user} name={fullName} className="size-9" />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">
            {fullName}
          </span>
          {email && (
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
              {email}
            </span>
          )}
        </span>

        <ChevronsUpDown
          size={16}
          className="shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
        />
      </button>

      {/* MENU */}
      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          onKeyDown={handleMenuKeyDown}
          className="dlt-menu absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
            <Avatar user={user} name={fullName} className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {fullName}
              </p>
              {email && (
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {email}
                </p>
              )}
            </div>
          </div>

          <div className="mx-1 border-t border-border" />

          <div className="pt-1.5">
            <Link
              role="menuitem"
              to="/profile"
              onClick={() => closeMenu()}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-secondary focus-visible:bg-secondary"
            >
              <UserRound size={16} className="text-muted-foreground" />
              Edit profile
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-destructive outline-none transition-colors hover:bg-destructive/10 focus-visible:bg-destructive/10 disabled:opacity-60"
            >
              <LogOut size={16} />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      )}

      <style>{`
        .dlt-menu {
          transform-origin: bottom center;
          animation: dlt-menu-in 140ms ease-out;
        }
        @keyframes dlt-menu-in {
          from { opacity: 0; transform: translateY(4px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dlt-menu { animation: none; }
        }
      `}</style>
    </div>
  );
}

function Avatar({ user, name, className }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-lg bg-brand-soft",
        className,
      )}
    >
      {user?.profileImage ? (
        <img
          src={user.profileImage}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-sm font-bold text-foreground">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
