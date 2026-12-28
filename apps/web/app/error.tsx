"use client";
import { Button } from "@fusio/ui";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="grid gap-3 p-4"><h1>Something went wrong</h1><Button onClick={reset}>Try again</Button></main>; }
