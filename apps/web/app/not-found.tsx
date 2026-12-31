import Link from "next/link";
import "@fusio/ui/components.css";
import "../features/circles/circles.css";
import { Logo } from "./logo";

export default function NotFound() {
  return (<main className="nf">
    <Logo />
    <h1>Page not found</h1>
    <form action="/discover" className="col" role="search"><input className="input" name="q" aria-label="Search campaigns" placeholder="Search campaigns" /><button type="submit" className="btn btn-primary">Search campaigns</button></form>
    <Link className="btn btn-outline" href="/home">Go to Home</Link>
  </main>);
}
