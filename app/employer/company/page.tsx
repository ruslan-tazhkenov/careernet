"use client";

import { useEffect, useState } from "react";
import RequireRole from "../../components/RequireRole";
import { supabase } from "../../../lib/supabaseClient";

type Company = {
  id: string;
  owner_id: string;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  status: "pending" | "approved" | "rejected";
};

export default function EmployerCompanyPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [company, setCompany] = useState<Company | null>(null);

  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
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

    const { data, error } = await supabase
      .from("companies")
      .select("id,owner_id,name,website,industry,description,status")
      .eq("owner_id", userId)
      .maybeSingle();

    if (error) {
      setMsg(error.message);
      setLoading(false);
      return;
    }

    if (data) {
      const c = data as Company;
      setCompany(c);
      setName(c.name ?? "");
      setWebsite(c.website ?? "");
      setIndustry(c.industry ?? "");
      setDescription(c.description ?? "");
    } else {
      setCompany(null);
    }

    setLoading(false);
  }

  async function save() {
    setSaving(true);
    setMsg(null);

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      setMsg("Not logged in.");
      setSaving(false);
      return;
    }
    const userId = userData.user.id;

    if (!name.trim()) {
      setMsg("Company name is required.");
      setSaving(false);
      return;
    }

    // If company exists → update, else insert
    if (company) {
      const { error } = await supabase
        .from("companies")
        .update({
          name: name.trim(),
          website: website.trim() || null,
          industry: industry.trim() || null,
          description: description.trim() || null,
          status: "pending", // any change re-triggers moderation
        })
        .eq("id", company.id);

      if (error) setMsg(error.message);
      else setMsg("Saved. Status set to pending for moderator review ✅");
    } else {
      const { error } = await supabase.from("companies").insert({
        owner_id: userId,
        name: name.trim(),
        website: website.trim() || null,
        industry: industry.trim() || null,
        description: description.trim() || null,
        status: "pending",
      });

      if (error) setMsg(error.message);
      else setMsg("Company created. Status pending ✅");
    }

    setSaving(false);
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <RequireRole allow={["employer"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif", maxWidth: 700 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Employer: Your Company</h1>
        <p style={{ marginTop: 6, color: "#555" }}>
          Create your company profile. A moderator must approve it before you can post jobs.
        </p>

        {loading ? (
          <p style={{ marginTop: 16 }}>Loading…</p>
        ) : (
          <>
            <div style={{ marginTop: 16, padding: 14, border: "1px solid #eee", borderRadius: 12, background: "white" }}>
              <div style={{ marginBottom: 8, color: "#555" }}>
                Current status: <b>{company?.status ?? "not created"}</b>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Company name *</div>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full" style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Website</div>
                  <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Industry</div>
                  <input value={industry} onChange={(e) => setIndustry(e.target.value)} style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <label>
                  <div style={{ fontSize: 13, color: "#555" }}>Description</div>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} style={{ width: "100%", padding: 10, border: "1px solid #ddd", borderRadius: 10 }} />
                </label>

                <button
                  onClick={save}
                  disabled={saving}
                  style={{ padding: "10px 12px", borderRadius: 12, border: "1px solid #111", background: "#111", color: "white", cursor: "pointer" }}
                >
                  {saving ? "Saving…" : "Save Company"}
                </button>

                {msg && (
                  <div style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", background: "#fafafa" }}>
                    {msg}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </RequireRole>
  );
}