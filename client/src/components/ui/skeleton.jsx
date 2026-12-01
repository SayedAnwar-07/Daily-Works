import { cn } from "cn";

function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse w-fullmd bg-muted", className)}
      {...props}
    />
  );
}

export { Skeleton };
