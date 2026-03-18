"use client";

import useSWR from "swr";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "../../../lib/api";
import { useAuth } from "../../../lib/auth-context";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  dueDate: string | null;
}

interface GoalDetail {
  id: string;
  title: string;
  description: string;
  status: string;
  tasks: Task[];
}

const fetchGoal = (accessToken: string, id: string) => async () =>
  apiRequest<GoalDetail>(`/goals/${id}`, { accessToken });

export default function GoalDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { accessToken } = useAuth();

  if (!accessToken) {
    router.push("/auth/login");
    return null;
  }

  const { data, error, isLoading, mutate } = useSWR(
    params?.id ? ["goal", params.id, accessToken] : null,
    params?.id ? fetchGoal(accessToken, params.id) : null
  );

  const runAgent = async () => {
    if (!params?.id) return;
    await apiRequest(`/agent/runs/goal/${params.id}`, {
      method: "POST",
      accessToken,
    });
    await mutate();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between" style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <h2 className="page-title">Goal details</h2>
          <p className="muted">
            View the tasks and run the AI agent to generate or update a plan.
          </p>
        </div>
        <Link href="/dashboard" className="btn-ghost">
          Back to dashboard
        </Link>
      </div>

      {isLoading && <p className="muted">Loading goal...</p>}
      {error && <p className="muted" style={{ color: "#fca5a5" }}>{String(error)}</p>}

      {data && (
        <>
          <div className="card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>{data.title}</h3>
            <p className="muted" style={{ marginTop: "0.25rem" }}>
              {data.description}
            </p>
            <p className="muted" style={{ marginTop: "0.25rem" }}>
              Status: {data.status}
            </p>
            <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem" }}>
              <button className="btn-primary" onClick={runAgent}>
                Run agent for this goal
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Tasks</h3>
            {data.tasks.length === 0 && (
              <p className="muted" style={{ marginTop: "0.5rem" }}>
                No tasks yet. Run the agent to generate a plan.
              </p>
            )}
            {data.tasks.length > 0 && (
              <ul style={{ marginTop: "0.5rem", listStyle: "none", padding: 0 }}>
                {data.tasks.map((task) => (
                  <li
                    key={task.id}
                    style={{
                      padding: "0.5rem 0",
                      borderBottom: "1px solid rgba(148,163,184,0.3)",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "1rem",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.95rem", fontWeight: 500 }}>{task.title}</div>
                      {task.description && (
                        <div className="muted" style={{ marginTop: "0.15rem" }}>
                          {task.description}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="muted">{task.status}</div>
                      {task.dueDate && (
                        <div className="muted" style={{ fontSize: "0.75rem" }}>
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

