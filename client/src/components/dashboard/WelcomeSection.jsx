import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

export default function WelcomeSection({ user, onNewTask }) {
  const today = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  return (
    <>
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {today}
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {getGreeting()}, {user?.firstName || "there"}!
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

      {/* MOBILE + TABLET: floating action button above the bottom nav */}
      <button
        type="button"
        onClick={onNewTask}
        aria-label="Create task"
        className="
          fixed right-4 bottom-20 z-30 lg:hidden
          inline-flex h-12 w-12 items-center justify-center gap-2
          rounded-full bg-brand text-ink
          shadow-hover transition
          hover:bg-brand-hover active:scale-95
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring
          sm:w-auto sm:px-6
        "
        style={{
          bottom: "calc(max(env(safe-area-inset-bottom), 0.75rem) + 5.5rem)",
        }}
      >
        <Plus size={20} strokeWidth={2.4} />
      </button>
    </>
  );
}
