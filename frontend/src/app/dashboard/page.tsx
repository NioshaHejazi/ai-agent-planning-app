"use client";

import useSWR from "swr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";

interface Goal {
  id: string;
  title: string;
  description: string;
  status: string;
}

const fetcher = (accessToken: string | null) => async () => {
  if (!accessToken) {
    throw new Error("Not authenticated");
  }
  return apiRequest<Goal[]>("/goals", { accessToken });
};

export default function DashboardPage() {
  const router = useRouter();
  const { accessToken, setAccessToken } = useAuth();
  const { data, error, isLoading, mutate } = useSWR(
    accessToken ? ["goals", accessToken] : null,
    accessToken ? fetcher(accessToken) : null
  );

  if (!accessToken) {
    router.push("/auth/login");
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Your goals</h2>
          <p className="muted">High-level view of your AI-generated plans.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Link href="/goals/new" className="btn-primary">
            New goal
          </Link>
          <button
            className="btn-ghost"
            onClick={() => {
              setAccessToken(null);
              router.push("/auth/login");
            }}
          >
            Logout
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {isLoading && <p className="muted">Loading goals...</p>}
        {error && <p className="muted" style={{ color: "#fca5a5" }}>{String(error)}</p>}
        {data && data.length === 0 && <p className="muted">No goals yet. Create your first one.</p>}
        {data &&
          data.map((goal) => (
            <Link key={goal.id} href={`/goals/${goal.id}`} className="card" style={{ display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>{goal.title}</h3>
                  <p className="muted" style={{ marginTop: "0.25rem" }}>
                    {goal.description}
                  </p>
                </div>
                <span className="muted">{goal.status}</span>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
}

