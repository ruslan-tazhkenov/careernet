import RequireRole from "../components/RequireRole";
import Link from "next/link";

export default function StudentPage() {
  return (
    <RequireRole allow={["student"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Student Dashboard</h1>
        <ul style={{ marginTop: 16, lineHeight: 2 }}>
          <li>
            <Link href="/student/jobs">→ Browse Approved Jobs</Link>
          </li>
        </ul>
      </div>
    </RequireRole>
  );
}