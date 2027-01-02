"use client";
import { useEffect, useState } from "react";
import { api, followerSource, isSynced, useLoad, type Me } from "../../../../lib/api";

const load = () => api<Me>("creator", "/me");

/** An admin looks for the code in the Instagram bio. This check does not read Instagram. */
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
  if (!profile?.instagram || isSynced(profile.followersCheckedOn)) return null;
  const ask = () => { setFailed(""); api("creator", "/me/instagram-check", "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (
    <section className="card col" aria-label="Instagram verification">
      <h2>Instagram verification</h2>
      {profile.instagramStatus === "verified" ? <>
        <p role="status">@{profile.instagram} is verified.</p>
        <p>Follower count {profile.followers.toLocaleString("en-IN")}: {followerSource(profile.followersCheckedOn)}</p>
        {!profile.followersCheckedOn && (profile.instagramWaiting ? <p role="status">Waiting for a check by Fusio.</p> : <><p className="muted small">Enter the count shown on Instagram and save, then ask for a check.</p><button type="button" className="btn btn-secondary" onClick={ask}>Ask to check followers</button></>)}
      </> : <>
        <p>Add <b>{profile.instagramCode}</b> to the bio of @{profile.instagram}, then ask for a check. You can remove it once verified.</p>
        {profile.instagramStatus === "waiting" ? <p role="status">Waiting for a check by Fusio.</p> : <button type="button" className="btn btn-secondary" onClick={ask}>Ask for a check</button>}
      </>}
      {failed && <p role="alert" className="err">{failed}</p>}
    </section>
  );
}
