import { useMemo } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

/* Shimmer effect for the floating button (phone + tablet only) */
const shimmerCss = `
.fab-shimmer {
  overflow: hidden;
  isolation: isolate;
}

.fab-shimmer::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: -60%;
  width: 50%;
  background: linear-gradient(
    100deg,
    transparent 0%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 100%
  );
  transform: skewX(-20deg);
  z-index: -1;
  pointer-events: none;
  animation: fab-shimmer-sweep 2.4s ease-in-out infinite;
}

@keyframes fab-shimmer-sweep {
  0% { left: -60%; }
  60%, 100% { left: 130%; }
}

@media (prefers-reduced-motion: reduce) {
  .fab-shimmer::after { animation: none; }
}
`;

export default function WelcomeSection({ user, onNewTask }) {
  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [],
  );

  return (
    <>
      <style>{shimmerCss}</style>

      {/*
        Desktop only. On phone + tablet this whole section is
        display:none, so it takes no space and adds no gap in the
        parent layout. (Before, the section itself still rendered
        with both children hidden, leaving an empty block that the
        parent's gap turned into extra space above the search bar.)
        The floating button below is fixed, so it never affects layout.
      */}
      <section className="hidden justify-between gap-5 lg:flex lg:items-center">
        {/* LEFT: greeting block (desktop only) */}
        <div className="hidden min-w-0 lg:block">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays size={15} strokeWidth={1.75} />
            <time>{today}</time>
          </div>

          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
            {getGreeting()}, {user?.firstName || "there"}
          </h1>
        </div>

        {/* DESKTOP: regular button in the header */}
        <Button
          onClick={onNewTask}
          className="hidden h-11 shrink-0 rounded-full bg-brand px-5 font-semibold text-ink shadow-none transition hover:bg-brand-hover lg:inline-flex"
        >
          <Plus size={18} />
          Create task
        </Button>
      </section>

      {/* PHONE + TABLET: Floating Add Task Button with shimmer */}
      <Button
        type="button"
        size="icon"
        onClick={onNewTask}
        aria-label="Create new task"
        title="Create new task"
        className="
          fab-shimmer
          fixed bottom-[calc(80px+env(safe-area-inset-bottom))]
          right-5 z-20 size-14
          rounded-full bg-brand text-black
          shadow-lg transition-colors duration-200
          hover:bg-brand-hover hover:text-black
          active:scale-95
          focus-visible:ring-2 focus-visible:ring-brand-dark
          lg:hidden
        "
      >
        <Plus size={26} strokeWidth={2} />
      </Button>
    </>
  );
}
