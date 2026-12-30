// Supabase sign-in. null when it is not configured, and then the stand-in login is used.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;
// Admin keeps its own saved sign-in, so it can differ from the creator or agency one on the same address.
const adminClient = url && key ? createClient(url, key, { auth: { storageKey: "fusio-admin-auth", detectSessionInUrl: false } }) : null;
/** True on an admin page, and on the sign-in page that leads back to one. Browser only. */
export const onAdmin = () => /^\/admin(\/|$)/.test(location.pathname) || new URLSearchParams(location.search).get("next") === "/admin";
export const authFor = (admin = onAdmin()) => (admin ? adminClient : supabase);
