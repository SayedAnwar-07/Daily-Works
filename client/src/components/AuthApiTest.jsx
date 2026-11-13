import { useState } from "react";
import useApi from "@/hooks/useApi";

export default function AuthApiTest() {
  const api = useApi();

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const testAuthentication = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await api.get("/auth/protected-test");

      setResult({
        status: response.status,
        data: response.data,
      });
    } catch (error) {
      setResult({
        status: error.response?.status ?? "Network Error",
        data: error.response?.data ?? {
          message: error.message,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-xl rounded-md border bg-card p-5">
      <h2 className="text-lg font-semibold">Clerk API Connection Test</h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Test your React to Express authentication.
      </p>

      <button
        type="button"
        onClick={testAuthentication}
        disabled={loading}
        className="mt-5 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Authentication"}
      </button>

      {result && (
        <div className="mt-5 rounded-md border bg-muted/40 p-4">
          <p className="mb-2 text-sm font-semibold">
            HTTP Status: {result.status}
          </p>

          <pre className="overflow-x-auto text-xs leading-6">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
