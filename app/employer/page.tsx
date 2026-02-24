import RequireRole from "../components/RequireRole";
import Link from "next/link";

export default function EmployerPage() {
  return (
    <RequireRole allow={["employer"]}>
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Employer Dashboard</h1>

        <ul style={{ marginTop: 16, lineHeight: 2 }}>
          <li>
            <Link href="/employer/company">→ My Company</Link>
          </li>
          <li>
            <Link href="/employer/jobs">→ My Jobs</Link>
          </li>
          <li>
            <Link href="/employer/applications">→ Applications</Link>
          </li>
        </ul>
      </div>
    </RequireRole>
  );
}