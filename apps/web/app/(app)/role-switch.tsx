"use client";
import { useEffect, useState } from "react";
import { readRole, type Role } from "../../lib/role";

/** Shows the side picked on the first screen and lets the visitor change it. The address is what counts. */
export function useRole() {
  const [role, setRole] = useState<Role | "">("");
  useEffect(() => setRole(readRole()), []);
  const change = (next: Role) => {
    const url = new URL(location.href);
    url.searchParams.set("as", next);
    history.replaceState(history.state, "", url);
    setRole(next);
  };
  return [role, change] as const;
}

export function RoleSwitch({ role, onChange }: { role: Role | ""; onChange: (role: Role) => void }) {
  return (
    <div className="seg-role" role="group" aria-label="I am">
      {(["creator", "agency", "brand"] as const).map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => onChange(r)}>{r === "creator" ? "Creator" : r === "agency" ? "Agency" : "Brand / local business"}</button>)}
    </div>
  );
}
