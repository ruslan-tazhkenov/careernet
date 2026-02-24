import RequireRole from "../components/RequireRole";
import Link from "next/link";

export default function AdminPage() {
  return (
    <RequireRole allow={["moderator"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Moderator Dashboard</h1>
        <p style={{ marginTop: 8 }}>
          Approve companies first, then approve jobs.
        </p>

        <ul style={{ marginTop: 16, lineHeight: 2 }}>
          <li>
            <Link href="/admin/companies">→ Review Companies</Link>
          </li>
          <li>
            <Link href="/admin/jobs">→ Review Jobs</Link>
          </li>
        </ul>
      </div>
    </RequireRole>
  );
}