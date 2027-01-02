import Link from "next/link";

export function Logo({ href = "/home" }: { href?: string }) {
  return <Link className="logo" href={href} aria-label="Fusio home"><img src="/favicon.svg" alt="" width={32} height={32} /><span>fusio</span></Link>;
}