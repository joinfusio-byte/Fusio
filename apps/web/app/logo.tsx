import Link from "next/link";

export function Logo() {
  return <Link className="brand" href="/home"><img src="/favicon.svg" alt="" width={30} height={30} />Fusio</Link>;
}
