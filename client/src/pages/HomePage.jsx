import { Link } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { ArrowRight, Code2 } from "lucide-react";

import CurrentUserProfile from "@/components/auth/CurrentUserProfile";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link to="/" className="text-lg font-semibold">
          Client
        </Link>

        <div className="flex items-center gap-3">
          <Show when="signed-out">
            <Link
              to="/sign-in"
              className="w-fullmd border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              Sign In
            </Link>

            <Link
              to="/sign-up"
              className="w-fullmd bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create Account
            </Link>
          </Show>

          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </header>

      <section className="mx-auto flex min-h-[80vh] max-w-4xl flex-col items-center justify-center px-6 text-center">
        <CurrentUserProfile />

        <Code2 className="my-6 size-12" />

        <h1 className="text-4xl font-semibold tracking-tight">
          Welcome to Your Application
        </h1>

        <p className="mt-4 max-w-xl text-muted-foreground">
          Your React, Express, Clerk and MongoDB application is under
          development.
        </p>

        <Link
          to="/sign-up"
          className="mt-8 inline-flex items-center gap-2 w-fullmd bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Get Started
          <ArrowRight className="size-4" />
        </Link>
      </section>
    </main>
  );
}
