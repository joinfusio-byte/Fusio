import Link from "next/link";

export function ProfileTabs({ on }: { on: "edit" | "preview" }) {
  return (
    <nav className="p7-tabs" aria-label="Profile views">
      <Link href="/profile" aria-current={on === "edit" ? "page" : undefined}>Edit profile</Link>
      <Link href="/profile/preview" aria-current={on === "preview" ? "page" : undefined}>Preview profile</Link>
    </nav>
  );
}
