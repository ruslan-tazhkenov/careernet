"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUserAndRole, Role } from "../../lib/auth";

export default function RequireRole({
  allow,
  children,
}: {
  allow: Role[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [status, setStatus] = useState("Checking session...");

  useEffect(() => {
    (async () => {
      const { userId, role, error } = await getCurrentUserAndRole();

      if (!userId) {
        setStatus("Not logged in. Redirecting...");
        router.push("/login");
        return;
      }

      if (!role) {
        setStatus(error ?? "No role found. Redirecting...");
        router.push("/login");
        return;
      }

      if (!allow.includes(role)) {
        setStatus("Access denied. Redirecting...");
        router.push("/");
        return;
      }

      setOk(true);
    })();
  }, [allow, router]);

  if (!ok) {
    return (
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        {status}
      </div>
    );
  }

  return <>{children}</>;
}