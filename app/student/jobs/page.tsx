"use client";

import React, { useEffect, useState } from "react";
import RequireRole from "../../components/RequireRole";
import { supabase } from "../../../lib/supabaseClient";

type Job = {
  id: string;
  title: string;
  description: string | null;
  status: "pending" | "approved" | "rejected";
  company_id: string;
  company?: { name: string } | null; // <-- joined company object
};

export default function StudentJobsPage() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    setMsg(null);

    const { data, error } = await supabase
      .from("jobs")
      .select(
        `
        id,
        title,
        description,
        status,
        company_id,
        company:companies ( name )
      `
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .returns<Job[]>();

    if (error) {
      setError(error.message);
      setJobs([]);
      setLoading(false);
      return;
    }

    setJobs(data ?? []);
    console.log(data);
    setLoading(false);
  }

  async function apply(jobId: string) {
    setMsg(null);
    setError(null);

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      setError("Not logged in.");
      return;
    }

    const studentId = userData.user.id;

    // Prevent duplicate applications
    const { data: existing, error: exErr } = await supabase
      .from("applications")
      .select("id")
      .eq("job_id", jobId)
      .eq("student_id", studentId)
      .maybeSingle();

    if (exErr) {
      setError(exErr.message);
      return;
    }

    if (existing) {
      setMsg("You already applied for this job ✅");
      return;
    }

    const { error } = await supabase.from("applications").insert({
      job_id: jobId,
      student_id: studentId,
      status: "submitted",
    });

    if (error) {
      setError(error.message);
      return;
    }

    setMsg("Application submitted ✅");
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <RequireRole allow={["student"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif", maxWidth: 900 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Student: Approved Jobs</h1>

        <div style={{ marginTop: 12 }}>
          <button
            onClick={load}
            style={{
              padding: "8px 12px",
              borderRadius: 10,
              border: "1px solid #ddd",
              background: "white",
              cursor: "pointer",
            }}
          >
            Refresh
          </button>
        </div>

        {msg && (
          <div
            style={{
              marginTop: 12,
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ddd",
              background: "#fafafa",
            }}
          >
            {msg}
          </div>
        )}

        {error && (
          <div
            style={{
              marginTop: 12,
              padding: 10,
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
                No approved jobs yet.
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
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{j.title}</div>

                  <div style={{ marginTop: 4, fontSize: 13, color: "#555" }}>
                    Company: <b>{j.company?.name ?? j.company_id}</b>
                  </div>

                  {j.description && (
                    <div style={{ marginTop: 8, fontSize: 13, color: "#333" }}>
                      {j.description}
                    </div>
                  )}

                  <div style={{ marginTop: 10 }}>
                    <button
                      onClick={() => apply(j.id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        border: "1px solid #111",
                        background: "#111",
                        color: "white",
                        cursor: "pointer",
                      }}
                    >
                      Apply
                    </button>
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