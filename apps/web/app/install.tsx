"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "./(app)/kit.css";

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
// The root layout catches the browser's offer early and keeps it here.
type Caught = Window & { fusioInstall?: { event: Prompt; admin: boolean } | null };

export function InstallBanner() {
  const admin = usePathname().startsWith("/admin");
  const key = admin ? "install-admin-closed" : "install-closed";
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const read = () => {
      const caught = (window as Caught).fusioInstall;
      setPrompt(caught && caught.admin === admin ? caught.event : null);
    };
    const installed = () => setShow(false);
    let closed = false;
    try { closed = !!localStorage.getItem(key); } catch {}
    setShow(!closed && !matchMedia("(display-mode: standalone)").matches && !(navigator as Navigator & { standalone?: boolean }).standalone);
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
    read();
    addEventListener("fusio-install", read);
    addEventListener("appinstalled", installed);
    return () => { removeEventListener("fusio-install", read); removeEventListener("appinstalled", installed); };
  }, [admin, key]);
  // The admin app shows the banner even without an offer, as Chrome often withholds it once Fusio itself is installed.
  if (!show || (!prompt && !ios && !admin)) return null;
  const close = () => { setShow(false); try { localStorage.setItem(key, "1"); } catch {} };
  async function install() {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    (window as Caught).fusioInstall = null;
    setPrompt(null);
    if (outcome === "accepted") setShow(false);
  }
  return (
    <aside className="install" aria-label="Install app">
      <img src={admin ? "/admin-192.png" : "/icon-192.png"} alt="" />
      <div>
        <strong>{admin ? "Install Fusio Admin" : "Install the Fusio app"}</strong>
        <p>{ios ? "Tap the Share icon, then \u201cAdd to Home Screen\u201d."
          : prompt ? (admin ? "Add the admin dashboard to your home screen." : "Add Fusio to your home screen for quick access.")
          : "Open the browser menu and choose \u201cAdd to Home screen\u201d."}</p>
        {prompt && <span className="row"><button type="button" className="btn btn-primary" onClick={install}>Install</button><button type="button" className="btn btn-soft" onClick={close}>Not now</button></span>}
      </div>
      <button type="button" className="x" aria-label="Dismiss" onClick={close}>×</button>
    </aside>
  );
}
