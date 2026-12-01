import useCurrentUser from "@/hooks/useCurrentUser";
import { useAuth } from "@clerk/react";

export default function CurrentUserProfile() {
  const { getToken } = useAuth();
  const { user, isLoading, error, isAuthenticated, refreshUser } =
    useCurrentUser();

  const copyClerkToken = async () => {
    try {
      const token = await getToken();

      if (!token) {
        alert("No Clerk session token found. Please login.");
        return;
      }

      await navigator.clipboard.writeText(token);

      alert("Clerk Bearer Token copied!");
    } catch (error) {
      console.error("Token error:", error);
    }
  };

  if (isLoading) {
    return <div className="w-fullmd border p-5">Loading your profile...</div>;
  }

  if (error) {
    return (
      <div className="w-fullmd border border-red-300 p-5">
        <p className="text-sm text-red-600">{error}</p>

        <button
          onClick={refreshUser}
          className="mt-3 w-fullmd border px-3 py-2 text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="w-full max-w-md w-fullmd border bg-card p-5">
      <div className="flex items-center gap-3">
        {user.profileImage && (
          <img
            src={user.profileImage}
            alt="Profile"
            className="size-12 w-fullfull object-cover"
          />
        )}

        <div>
          <h2 className="font-semibold">
            {user.firstName} {user.lastName}
          </h2>

          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="mt-5 space-y-2 text-sm">
        <p>
          <span className="font-medium">Username:</span>{" "}
          {user.username || "Not provided"}
        </p>

        <p>
          <span className="font-medium">Role:</span> {user.role}
        </p>

        <p>
          <span className="font-medium">Account:</span>{" "}
          {user.isActive ? "Active" : "Inactive"}
        </p>
      </div>

      <button
        onClick={copyClerkToken}
        className="mt-4 w-fullmd bg-gray-400 px-4 py-2 text-sm text-black"
      >
        Copy Clerk Token
      </button>

      <button
        onClick={refreshUser}
        className="mt-5 w-fullmd border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
      >
        Refresh Profile
      </button>
    </div>
  );
}
