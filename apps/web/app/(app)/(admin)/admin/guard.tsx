"use client";
import { useEffect } from "react";
import { authFor } from "../../../../lib/auth";

/** Sends a visitor with no admin sign-in to the admin sign-in screen. */
export function AdminGuard() {
  useEffect(() => {
    void authFor(true)?.auth.getSession().then(({ data }) => { if (!data.session && location.pathname !== "/admin/login") location.replace("/admin/login?next=/admin"); });
  }, []);
  return null;
}
