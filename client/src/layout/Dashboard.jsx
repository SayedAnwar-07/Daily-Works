import useCurrentUser from "@/hooks/useCurrentUser";

export default function Dashboard() {
  const { user, isLoading, isAuthenticated } = useCurrentUser();

  if (isLoading) {
    return <p>Loading profile...</p>;
  }

  if (!isAuthenticated) {
    return <p>Please sign in.</p>;
  }

  return (
    <div>
      <h1>Welcome, {user.firstName}!</h1>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}
