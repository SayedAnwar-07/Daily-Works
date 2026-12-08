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

      {/* MOBILE: Floating Add Task Button */}
      <Button
        type="button"
        size="icon"
        onClick={onNewTask}
        aria-label="Create new task"
        title="Create new task"
        className="
    fixed bottom-[calc(80px+env(safe-area-inset-bottom))]
    right-5 z-20 size-14
    rounded-full bg-brand text-black
    shadow-lg transition-colors duration-200
    hover:bg-brand-hover hover:text-black
    active:scale-95
    focus-visible:ring-2 focus-visible:ring-brand-dark
    sm:hidden
  "
      >
        <Plus size={26} strokeWidth={2} />
      </Button>
    </>
  );
}
