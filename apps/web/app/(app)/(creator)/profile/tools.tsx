"use client";
import Link from "next/link";
import "../../../../features/profile/profile.css";

/** Says the profile is needed before a tool can be used. */
export const NeedsProfile = ({ title }: { title: string }) => (
  <div className="tl">
    <h1>{title}</h1>
    <p>Set up your creator profile first.</p>
    <Link className="btn btn-primary" href="/profile">Set up your profile</Link>
  </div>
);
