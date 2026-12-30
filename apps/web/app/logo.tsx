import Link from "next/link";

export function Logo({ href = "/home" }: { href?: string }) {
  return <Link className="brand" href={href}><img src="/favicon.svg" alt="" width={30} height={30} /><span>Fus<span className="io">io</span></span></Link>;
}
