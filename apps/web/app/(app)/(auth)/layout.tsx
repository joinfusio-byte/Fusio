"use client";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AuthFrame } from "../../../features/auth/shell";
import { supabase } from "../../../lib/auth";
import { GoogleSignIn } from "../google";

const framed = ["/login", "/signup", "/forgot", "/reset"];

export default function Layout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const admin = useSearchParams().get("next") === "/admin";
  if (!supabase || admin || !framed.includes(path)) return children;
  // One Google button for both pages, so switching between them does not reload it.
  const google = path === "/login" || path === "/signup";
  return <AuthFrame kept={google && <div className="fa-google fa-kept"><GoogleSignIn consent={false} /></div>}>{children}</AuthFrame>;
}
