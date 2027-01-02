"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "@fusio/ui/components.css";
import { appFor, apps, type AppName } from "../lib/app";

// The other apps' addresses. Without them, no link to them is offered.
const address = { creator: "", agency: process.env.NEXT_PUBLIC_AGENCY_URL, admin: process.env.NEXT_PUBLIC_ADMIN_URL };

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
// The root layout catches the browser's offer early and keeps it here.
type Caught = Window & { fusioInstall?: Prompt | null };

export function InstallBanner() {
  const path = usePathname();
  const [here, setHere] = useState<AppName>("creator");
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  // The admin and agency screens of the main address point to their own app.
  const wanted: AppName = here !== "creator" ? here : path.startsWith("/admin") ? "admin" : path.startsWith("/agency") ? "agency" : "creator";
  const elsewhere = wanted !== here ? address[wanted] : undefined;
  const key = `install-closed-${wanted}`;
  useEffect(() => {
    // /admin names its own app on any address, so it can be installed from there.
    setHere(path.startsWith("/admin") ? "admin" : appFor(location.host));
    const read = () => setPrompt((window as Caught).fusioInstall ?? null);
    const installed = () => setShow(false);
    let closed = false;
    try { closed = !!localStorage.getItem(key); } catch { /* storage is blocked: the banner just shows again */ }
    setShow(!closed && !matchMedia("(display-mode: standalone)").matches && !(navigator as Navigator & { standalone?: boolean }).standalone);
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
    read();
    addEventListener("fusio-install", read);
    addEventListener("appinstalled", installed);
    return () => { removeEventListener("fusio-install", read); removeEventListener("appinstalled", installed); };
  }, [key, path]);
  const offer = wanted === here ? prompt : null;
  if (!show || (!offer && !ios && !elsewhere)) return null;
  const close = () => { setShow(false); try { localStorage.setItem(key, "1"); } catch { /* storage is blocked: the banner just shows again */ } };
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
      <img src={apps[wanted].icon} alt="" />
      <div>
        <strong>Install {apps[wanted].title}</strong>
        <p>{elsewhere ? "It has its own address. Open it, then install it from there."
          : ios ? "Tap the Share icon, then “Add to Home Screen”." : "Add it to your home screen for quick access."}</p>
        {elsewhere && <a className="btn btn-primary btn-sm" href={`${elsewhere}${apps[wanted].start}`}>Open {apps[wanted].title}</a>}
        {!elsewhere && offer && <span className="row"><button type="button" className="btn btn-primary btn-sm" onClick={install}>Install app</button><button type="button" className="btn btn-ghost btn-sm" onClick={close}>Not now</button></span>}
      </div>
      <button type="button" className="icon-btn install-x" aria-label="Dismiss" onClick={close}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
    </aside>
  );
}
