import Link from "next/link";
import "./(app)/kit.css";
import { Logo } from "./logo";

export default function NotFound() {
  return (<main className="start">
    <Logo />
    <h1>Page not found</h1>
    <form action="/discover" className="col" role="search"><input className="input" name="q" aria-label="Search campaigns" placeholder="Search campaigns" /><button type="submit" className="btn btn-primary">Search</button></form>
    <Link className="btn btn-soft" href="/home">Home</Link>
    <Link className="btn btn-ghost" href="/discover">Campaigns</Link>
  </main>);
}
