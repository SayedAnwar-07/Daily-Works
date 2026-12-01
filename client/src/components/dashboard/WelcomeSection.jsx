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
    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {today}
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {getGreeting()}, {user?.firstName || "there"}!
        </h1>
      </div>

      <Button
        onClick={onNewTask}
        className="h-11 w-full shrink-0 rounded-md bg-[#647746] px-5 font-semibold text-white shadow-sm transition hover:bg-[#53643a] sm:w-auto"
      >
        <Plus size={18} />
        Create task
      </Button>
    </section>
  );
}
