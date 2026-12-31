"use client";
import { Button } from "@fusio/ui";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="grid gap-3 p-4"><h1>This page did not load</h1><p>Check your connection and try again. If it keeps happening, go home and open the page from there.</p><Button onClick={reset}>Try again</Button><a className="btn btn-outline" href="/home">Go to Home</a></main>; }
