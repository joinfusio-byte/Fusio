"use client";
import { useEffect, useState } from "react";
import { api, followerSource, useLoad, type Me } from "../../../lib/api";

const load = () => api<Me>("creator", "/me");

/** An admin looks for the code in the Instagram bio. Instagram is never read by the app itself. */
export function InstagramCheck() {
  const { data, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  // A saved profile may have a new username.
  useEffect(() => {
    const refresh = () => void reload();
    window.addEventListener("profile-saved", refresh);
    return () => window.removeEventListener("profile-saved", refresh);
  }, [reload]);
  const profile = data?.creatorProfile;
  if (!profile?.instagram) return null;
  const ask = () => { setFailed(""); api("creator", "/me/instagram-check", "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (
    <section className="card col" aria-label="Instagram verification">
      <h2>Instagram verification</h2>
      {profile.instagramStatus === "verified" ? <>
        <p role="status">@{profile.instagram} is verified.</p>
        <p>Follower count {profile.followers.toLocaleString("en-IN")}: {followerSource(profile.followersCheckedOn)}</p>
        {!profile.followersCheckedOn && (profile.instagramWaiting ? <p role="status">Waiting for a check by Fusio.</p> : <><p className="muted small">Enter the count shown on Instagram and save, then ask for a check.</p><button type="button" className="btn btn-outline" onClick={ask}>Ask to check followers</button></>)}
      </> : <>
        <p>Add <b>{profile.instagramCode}</b> to the bio of @{profile.instagram}, then ask for a check. You can remove it once verified.</p>
        {profile.instagramStatus === "waiting" ? <p role="status">Waiting for a check by Fusio.</p> : <button type="button" className="btn btn-outline" onClick={ask}>Ask for a check</button>}
      </>}
      {failed && <p role="alert" className="msg err">{failed}</p>}
    </section>
  );
}

/** There is no official Instagram connection yet, so nothing here is synced. */
export const InstagramConnection = () => (
  <section className="card col" aria-label="Instagram connection">
    <h2>Instagram connection</h2>
    <p><b>Not available yet.</b> Fusio does not read your Instagram or show synced numbers.</p>
    <p className="muted small">You type your counts. Fusio can check your username and follower count by hand.</p>
  </section>
);
