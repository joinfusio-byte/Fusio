// Each app has its own web address, which is what lets a phone install all three side by side.
export type AppName = "creator" | "agency" | "admin";

export const appFor = (host: string): AppName => {
  const name = host.split(".")[0]!;
  return name.includes("admin") ? "admin" : name.includes("agency") ? "agency" : "creator";
};

export const apps = {
  creator: { title: "Fusio", manifest: "/manifest.webmanifest", icon: "/icon-192.png", start: "/" },
  agency: { title: "Fusio Agency", manifest: "/agency.webmanifest", icon: "/agency-192.png", start: "/agency" },
  admin: { title: "Fusio Admin", manifest: "/admin.webmanifest", icon: "/admin-192.png", start: "/admin" },
};
