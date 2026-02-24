"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../components/RequireRole";
import { supabase } from "../../../lib/supabaseClient";

type Job = {
  id: string;
  company_id: string;
  title: string;
  description: string | null;
  status: "pending" | "approved" | "rejected";
  created_at?: string;
  companies?: { name: string } | null; // join result
};

export default function AdminJobsPage() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("jobs")
      .select("id,company_id,title,description,status,created_at, companies(name)")
      .order("created_at", { ascending: false })
      .returns<Job[]>(); // ✅ this is the important fix

    if (error) {
      setError(error.message);
      setJobs([]);
      setLoading(false);
      return;
    }

    setJobs(data ?? []);
    setLoading(false);
  }

  async function setStatus(id: string, status: "approved" | "rejected") {
    setError(null);

    const { error } = await supabase
      .from("jobs")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <RequireRole allow={["moderator"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Review Jobs</h1>
        <p style={{ marginTop: 6 }}>
          Only approved jobs become visible to students.
        </p>

        <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
          <button
            onClick={load}
            style={{
              padding: "8px 12px",
              border: "1px solid #ddd",
              borderRadius: 10,
              background: "white",
              cursor: "pointer",
            }}
          >
            Refresh
          </button>
        </div>

        {error && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 10,
              border: "1px solid #fecaca",
              background: "#fef2f2",
              color: "#991b1b",
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <p style={{ marginTop: 16 }}>Loading…</p>
        ) : (
          <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
            {jobs.length === 0 ? (
              <div
                style={{
                  padding: 12,
                  border: "1px solid #eee",
                  borderRadius: 12,
                  background: "white",
                }}
              >
                No jobs yet.
              </div>
            ) : (
              jobs.map((j) => (
                <div
                  key={j.id}
                  style={{
                    padding: 14,
                    border: "1px solid #eee",
                    borderRadius: 12,
                    background: "white",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>
                        {j.title}
                      </div>
                      <div style={{ marginTop: 4, fontSize: 13, color: "#555" }}>
                        Company: <b>{j.companies?.name ?? j.company_id}</b>
                      </div>
                      <div style={{ marginTop: 4, fontSize: 13, color: "#555" }}>
                        Status: <b>{j.status}</b>
                      </div>

                      {j.description && (
                        <div style={{ marginTop: 8, fontSize: 13, color: "#333" }}>
                          {j.description}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        minWidth: 120,
                      }}
                    >
                      <button
                        onClick={() => setStatus(j.id, "approved")}
                        disabled={j.status === "approved"}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 10,
                          border: "1px solid #111",
                          background: j.status === "approved" ? "#e5e7eb" : "#111",
                          color: j.status === "approved" ? "#111" : "white",
                          cursor: j.status === "approved" ? "not-allowed" : "pointer",
                        }}
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => setStatus(j.id, "rejected")}
                        disabled={j.status === "rejected"}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 10,
                          border: "1px solid #ddd",
                          background: j.status === "rejected" ? "#e5e7eb" : "white",
                          cursor: j.status === "rejected" ? "not-allowed" : "pointer",
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </RequireRole>
  );
}