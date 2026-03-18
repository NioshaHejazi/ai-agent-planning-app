"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import { useAuth } from "../../../lib/auth-context";

export default function NewGoalPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [constraints, setConstraints] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!accessToken) {
    router.push("/auth/login");
    return null;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let parsedConstraints: Record<string, unknown> | undefined;
      if (constraints.trim().length > 0) {
        parsedConstraints = JSON.parse(constraints);
      }
      const goal = await apiRequest<{ id: string }>("/goals", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          constraints: parsedConstraints,
        }),
        accessToken,
      });
      router.push(`/goals/${goal.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="page-title">Create a new goal</h2>
      <p className="muted">
        Describe what you want to achieve. The AI agent will break it into tasks and schedule them.
      </p>
      <form onSubmit={onSubmit} style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
        <div>
          <label className="label">Title</label>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
        </div>
        <div>
          <label className="label">Constraints (optional JSON)</label>
          <textarea
            className="textarea"
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            rows={3}
            placeholder='e.g. { "deadlineDays": 14, "maxHoursPerWeek": 10 }'
          />
        </div>
        {error && <p className="muted" style={{ color: "#fca5a5" }}>{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create goal"}
        </button>
      </form>
    </div>
  );
}

