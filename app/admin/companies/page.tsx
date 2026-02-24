"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../components/RequireRole";
import { supabase } from "../../../lib/supabaseClient";

type Company = {
  id: string;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  status: "pending" | "approved" | "rejected";
  owner_id: string;
  created_at?: string;
};

export default function AdminCompaniesPage() {
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("companies")
      .select("id,name,website,industry,description,status,owner_id,created_at")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    setCompanies((data as Company[]) ?? []);
    setLoading(false);
  }

  async function setStatus(id: string, status: "approved" | "rejected") {
    setError(null);
    const { error } = await supabase
      .from("companies")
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
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Review Companies</h1>
        <p style={{ marginTop: 6 }}>
          Approve companies before they can post jobs.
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
            {companies.length === 0 ? (
              <div
                style={{
                  padding: 12,
                  border: "1px solid #eee",
                  borderRadius: 12,
                  background: "white",
                }}
              >
                No companies yet.
              </div>
            ) : (
              companies.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 14,
                    border: "1px solid #eee",
                    borderRadius: 12,
                    background: "white",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{c.name}</div>
                      <div style={{ marginTop: 4, fontSize: 13, color: "#555" }}>
                        Status: <b>{c.status}</b>
                      </div>
                      <div style={{ marginTop: 6, fontSize: 13, color: "#555" }}>
                        {c.website ? (
                          <>
                            Website:{" "}
                            <a href={c.website} target="_blank" rel="noreferrer">
                              {c.website}
                            </a>
                          </>
                        ) : (
                          "Website: —"
                        )}
                      </div>
                      <div style={{ marginTop: 6, fontSize: 13, color: "#555" }}>
                        Industry: {c.industry ?? "—"}
                      </div>
                      {c.description && (
                        <div style={{ marginTop: 8, fontSize: 13, color: "#333" }}>
                          {c.description}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 120 }}>
                      <button
                        onClick={() => setStatus(c.id, "approved")}
                        disabled={c.status === "approved"}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 10,
                          border: "1px solid #111",
                          background: c.status === "approved" ? "#e5e7eb" : "#111",
                          color: c.status === "approved" ? "#111" : "white",
                          cursor: c.status === "approved" ? "not-allowed" : "pointer",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setStatus(c.id, "rejected")}
                        disabled={c.status === "rejected"}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 10,
                          border: "1px solid #ddd",
                          background: c.status === "rejected" ? "#e5e7eb" : "white",
                          cursor: c.status === "rejected" ? "not-allowed" : "pointer",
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