import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import {
  ListTodo,
  StickyNote,
  History,
  Menu,
  X,
  Sparkles,
  LogOut,
  ChevronRight,
  UserRound,
} from "lucide-react";

import { useClerk } from "@clerk/react";

import useCurrentUser from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";

// ============================================
// MOTIVATIONAL QUOTES
// ============================================
const motivationalQuotes = [
  "Small progress every day leads to extraordinary results.",
  "Discipline will take you where motivation cannot.",
  "Your future is created by what you do today.",
  "Don't stop until you are proud of yourself.",
  "A little progress each day adds up to big results.",
  "Focus on becoming better, not being perfect.",
  "Dream big. Start small. Act now.",
  "Your only competition is who you were yesterday.",
  "Consistency is the secret behind every success.",
  "One day or day one. You decide.",
  "Make yourself proud, even when nobody is watching.",
  "Every accomplishment starts with the decision to try.",
  "Difficult roads often lead to beautiful destinations.",
  "Stay patient. Your hard work will pay off.",
  "You are capable of more than you think.",
  "Don't wait for opportunity. Create it.",
  "Success is built on the days you don't feel like trying.",
  "Be stronger than your excuses.",
  "Your goals deserve your full commitment.",
  "Keep going. Your story is not finished yet.",
];

const getDailyQuote = () => {
  const today = new Date();

  const dateKey = Number(
    `${today.getFullYear()}${today.getMonth() + 1}${today.getDate()}`,
  );

  return motivationalQuotes[dateKey % motivationalQuotes.length];
};

// ============================================
// NAVIGATION
// ============================================

const links = [
  { to: "/", label: "My tasks", icon: ListTodo },
  { to: "/notes", label: "Notes", icon: StickyNote },
  { to: "/history", label: "History", icon: History },
];

// ============================================
// SIDEBAR CONTENT
// ============================================

function SidebarContent({ user, onNavigate }) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileRef = useRef(null);

  const { signOut } = useClerk();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Welcome";

  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddress ||
    user?.email ||
    "";

  // ==========================================
  // CLOSE PROFILE MENU ON OUTSIDE CLICK
  // ==========================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ==========================================
  // SIGN OUT
  // ==========================================

  const handleSignOut = async () => {
    setProfileMenuOpen(false);

    await signOut({
      redirectUrl: "/sign-in",
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* =====================================
          BRAND
      ===================================== */}

      <div className="mb-8 flex items-center gap-3 px-2 pt-2">
        <div
          className="
          grid size-10 shrink-0 place-items-center
          rounded-md bg-[#c8d879] text-[#30391b]
        "
        >
          <Sparkles size={21} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-bold tracking-tight text-[#24251f]">
            Daily Life Track
          </p>

          <p className="text-xs text-[#92958a]">Make every day count</p>
        </div>
      </div>

      {/* =====================================
          NAVIGATION
      ===================================== */}

      <div>
        <p
          className="
          mb-3 px-3 text-[10px] font-bold
          uppercase tracking-[0.18em] text-[#a0a295]
        "
        >
          Workspace
        </p>

        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors duration-200",
                  isActive
                    ? "bg-[#e9edcf] text-[#30391b] border"
                    : "text-[#74776b] hover:bg-white hover:text-[#25271f]",
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* =====================================
          SIDEBAR BOTTOM
      ===================================== */}

      <div className="mt-auto pt-8">
        {/* DAILY REMINDER */}

        <div className="mb-5 rounded-md bg-[#eef0e2] p-3">
          <div className="mb-2 flex items-center gap-2">
            <div
              className="
              grid size-7 shrink-0 place-items-center
              rounded-md bg-[#e1e5d1] text-[#647746]
            "
            >
              <Sparkles size={15} />
            </div>

            <p
              className="
              text-[10px] font-bold uppercase
              tracking-[0.12em] text-[#858b6c]
            "
            >
              Today's reminder
            </p>
          </div>

          <p className="text-xs font-medium leading-relaxed text-[#55594c]">
            {getDailyQuote()}
          </p>
        </div>

        {/* =====================================
            USER PROFILE BUTTON
        ===================================== */}

        <div ref={profileRef} className="relative">
          {/* PROFILE CARD */}

          <div
            className="
            flex items-center gap-3 rounded-md
            border border-[#e6e7de] bg-white/70 p-3
            transition-colors hover:border-[#cbd5b5]
            hover:bg-white
          "
          >
            {/* USER PROFILE IMAGE */}
            <div className="size-10 shrink-0 overflow-hidden rounded-md border border-[#e6e7de] bg-[#eef0e2]">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#647746]">
                  {fullName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* USER NAME */}

            <div className="min-w-0 flex-1">
              <p
                className="
                truncate text-sm font-bold
                tracking-tight text-[#303128]
              "
              >
                {fullName}
              </p>

              <p className="mt-0.5 text-[11px] text-[#92958a]">
                Make today count.
              </p>
            </div>

            {/* ACCOUNT MENU BUTTON */}

            <button
              type="button"
              onClick={() => setProfileMenuOpen((previous) => !previous)}
              className="
                grid size-8 shrink-0 place-items-center
                rounded-md text-[#777b6a]
                transition-all duration-200
                hover:bg-[#eef0e2] hover:text-[#30391b]
              "
              aria-label="Open account menu"
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              title="Account menu"
            >
              <LogOut
                size={17}
                className={cn(
                  "transition-transform duration-200",
                  profileMenuOpen && "rotate-180",
                )}
              />
            </button>
          </div>

          {/* =================================
              PROFILE DROPDOWN
          ================================= */}

          {profileMenuOpen && (
            <div
              role="menu"
              className="
                absolute bottom-full left-0 right-0 z-50
                mb-2 overflow-hidden rounded-md
                border border-[#e6e7de] bg-white
                shadow-lg shadow-black/5
              "
            >
              {/* PROFILE INFORMATION */}

              <div className="border-b border-[#eeeeea] p-3">
                <div className="flex items-center gap-2">
                  <div
                    className="
                    grid size-9 shrink-0 place-items-center
                    rounded-md bg-[#eef0e2] text-[#647746]
                  "
                  >
                    <UserRound size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#303128]">
                      {fullName}
                    </p>

                    {email && (
                      <p className="mt-0.5 truncate text-[10px] text-[#92958a]">
                        {email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* ACCOUNT DETAILS */}

              <div className="p-1.5">
                <div
                  className="
                  flex items-center gap-2.5
                  rounded-md px-3 py-2.5
                  text-xs text-[#777b6a]
                "
                >
                  <Sparkles size={15} />
                  <span>Daily Life Track</span>
                </div>

                <div className="my-1 border-t border-[#eeeeea]" />

                <Link
                  to="/profile"
                  onClick={() => setProfileMenuOpen(false)}
                  className="
                      flex w-full items-center gap-2.5
                      rounded-md px-3 py-2.5
                      text-xs font-medium text-[#55594c]
                      hover:bg-[#eef0e2]
                    "
                >
                  <UserRound size={15} />
                  Edit Profile
                </Link>

                <div className="my-1 border-t border-[#eeeeea]" />

                {/* SIGN OUT */}

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="
                    flex w-full items-center justify-between
                    rounded-md px-3 py-2.5
                    text-xs font-semibold text-red-600
                    transition-colors hover:bg-red-50
                  "
                >
                  <span className="flex items-center gap-2.5">
                    <LogOut size={15} />
                    Sign out
                  </span>

                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="mt-4 text-center">
          <p className="text-[10px] text-[#a0a295]">
            Your daily life, organized.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// APP LAYOUT
// ============================================

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user } = useCurrentUser();
  const location = useLocation();

  const page =
    links.find((item) => item.to === location.pathname)?.label ||
    "Daily Life Track";

  return (
    <div className="min-h-screen bg-[#f5f5ef] text-[#24251f]">
      {/* =====================================
          DESKTOP SIDEBAR
      ===================================== */}

      <aside
        className="
        fixed inset-y-0 left-0 z-30 hidden
        w-64 border-r border-[#e6e7de]
        bg-[#f8f8f3] px-5 py-6 lg:block
      "
      >
        <SidebarContent user={user} />
      </aside>

      {/* =====================================
          MOBILE SIDEBAR OVERLAY
      ===================================== */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="
              flex h-full w-72 max-w-[85vw]
              flex-col border-r border-[#e6e7de]
              bg-[#f8f8f3] p-5
            "
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE BUTTON */}

            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="
                  grid size-9 place-items-center
                  rounded-md text-[#55594c]
                  transition hover:bg-[#eef0e2]
                "
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>

            {/* SIDEBAR */}

            <div className="min-h-0 flex-1">
              <SidebarContent
                user={user}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <div className="min-h-screen lg:pl-64">
        {/* MOBILE HEADER ONLY */}

        <header
          className="
          sticky top-0 z-20 flex h-16
          items-center justify-between
          border-b border-[#e6e7de]
          bg-[#f8f8f3]/95 px-4
          backdrop-blur-xl lg:hidden
        "
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="
                grid size-9 place-items-center
                rounded-md text-[#55594c]
                transition hover:bg-[#eef0e2]
              "
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-sm font-bold">Daily Life Track</p>

              <p className="text-[10px] text-[#92958a]">{page}</p>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main
          className="
          mx-auto min-h-screen w-full max-w-[1600px]
          px-5 py-7 sm:px-8 sm:py-9
          lg:px-9 lg:py-9
        "
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
