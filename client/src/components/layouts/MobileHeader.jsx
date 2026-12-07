import { Link } from "react-router-dom";
import { Sparkles, UserRound } from "lucide-react";
import logo from "../../../public/favicon-180x180.png";

export default function MobileHeader({ user }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-xl lg:hidden">
      {/* BRAND */}

      <div className="flex items-center gap-3">
        <img src={logo} alt="Logo" className="h-10 rounded-full" />
        <div>
          <p className="text-sm font-bold tracking-tight text-foreground">
            Daily Life Track
          </p>

          <p className="text-[10px] text-muted-foreground">
            Make every day count
          </p>
        </div>
      </div>

      {/* PROFILE SHORTCUT */}

      <Link
        to="/profile"
        aria-label="Open profile"
        className="grid size-10 place-items-center overflow-hidden rounded-full border border-border bg-secondary"
      >
        {user?.profileImage ? (
          <img
            src={user.profileImage}
            alt="Profile"
            className="h-full w-full object-cover"
          />
        ) : (
          <UserRound size={19} className="text-foreground" />
        )}
      </Link>
    </header>
  );
}
