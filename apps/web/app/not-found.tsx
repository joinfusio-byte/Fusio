import Link from "next/link";
import "./(app)/kit.css";

export default function NotFound() {
  return (<main className="start">
    <Link className="brand" href="/home">Fusio</Link>
    <h1>Page not found</h1>
    <form action="/discover" className="col" role="search"><input className="input" name="q" aria-label="Search campaigns" placeholder="Search campaigns" /><button type="submit" className="btn btn-primary">Search</button></form>
    <Link className="btn btn-soft" href="/home">Home</Link>
    <Link className="btn btn-ghost" href="/discover">Campaigns</Link>
  </main>);
}
