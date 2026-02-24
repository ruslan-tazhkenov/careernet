"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../components/RequireRole";
import { supabase } from "../../../lib/supabaseClient";

type Company = { id: string; status: "pending" | "approved" | "rejected"; name: string };

type Job = {
  id: string;
  company_id: string;
  title: string;
  description: string | null;
  status: "pending" | "approved" | "rejected";
  created_at?: string;
};

export default function EmployerJobsPage() {
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    setLoading(true);
    setMsg(null);

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      setMsg("Not logged in.");
      setLoading(false);
      return;
    }
    const userId = userData.user.id;

    // employer's company
    const { data: c, error: cErr } = await supabase
      .from("companies")
      .select("id,status,name")
      .eq("owner_id", userId)
      .maybeSingle();

    if (cErr) {
      setMsg(cErr.message);
      setLoading(false);
      return;
    }

    if (!c) {
      setCompany(null);
      setJobs([]);
      setLoading(false);
      return;
    }

    setCompany(c as Company);

    // employer's jobs
    const { data: j, error: jErr } = await supabase
      .from("jobs")
      .select("id,company_id,title,description,status,created_at")
      .eq("company_id", (c as Company).id)
      .order("created_at", { ascending: false })
      .returns<Job[]>();

    if (jErr) setMsg(jErr.message);
    setJobs(j ?? []);
    setLoading(false);
  }

  async function createJob() {
    setMsg(null);

    if (!company) {
      setMsg("Create your company first: /employer/company");
      return;
    }

    if (company.status !== "approved") {
      setMsg("Your company must be APPROVED before posting jobs.");
      return;
    }

    if (!title.trim()) {
      setMsg("Job title is required.");
      return;
    }

    const { error } = await supabase.from("jobs").insert({
      company_id: company.id,
      title: title.trim(),
      description: description.trim() || null,
      status: "pending",
    });

    if (error) {
      setMsg(error.message);
      return;
    }

    setTitle("");
    setDescription("");
    setMsg("Job submitted. Status pending for moderator review ✅");
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <RequireRole allow={["employer"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif", maxWidth: 800 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Employer: Jobs</h1>

        {loading ? (
          <p style={{ marginTop: 16 }}>Loading…</p>
        ) : (
          <>
            <div style={{ marginTop: 12, padding: 12, border: "1px solid #eee", borderRadius: 12, background: "white" }}>
              <div style={{ color: "#555" }}>
                Company: <b>{company?.name ?? "Not created"}</b> — Status: <b>{company?.status ?? "—"}</b>
              </div>
              {!company && (
                <p style={{ marginTop: 8 }}>
                  You need a company profile first: go to <b>/employer/company</b>
                </p>
              )}
            </div>

            <div style={{ marginTop: 16, padding: 14, border: "1px solid #eee", borderRadius: 12, background: "white" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Create a job</h2>

              <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Title *</div>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Description</div>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <button
                  onClick={createJob}
                  style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #111", background: "#111", color: "white", cursor: "pointer" }}
                >
                  Submit job for approval
                </button>

                {msg && (
                  <div style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", background: "#fafafa" }}>
                    {msg}
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Your jobs</h2>

              <div style={{ marginTop: 10, display: "grid", gap: 12 }}>
                {jobs.length === 0 ? (
                  <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 12, background: "white" }}>
                    No jobs yet.
                  </div>
                ) : (
                  jobs.map((j) => (
                    <div key={j.id} style={{ padding: 12, border: "1px solid #eee", borderRadius: 12, background: "white" }}>
                      <div style={{ fontWeight: 700 }}>{j.title}</div>
                      <div style={{ marginTop: 4, fontSize: 13, color: "#555" }}>
                        Status: <b>{j.status}</b>
                      </div>
                      {j.description && <div style={{ marginTop: 8, fontSize: 13 }}>{j.description}</div>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </RequireRole>
  );
}