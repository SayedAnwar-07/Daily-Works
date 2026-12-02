import { UserProfile } from "@clerk/react";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold">Account Settings</h1>

      <UserProfile routing="path" path="/profile" />
    </div>
  );
}
