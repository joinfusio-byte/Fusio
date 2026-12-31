import Link from "next/link";

export function Logo({ href = "/home" }: { href?: string }) {
  return <Link className="brand" href={href}><img src="/favicon.svg" alt="" width={36} height={36} /><span>fus<span className="io">io</span></span></Link>;
}
