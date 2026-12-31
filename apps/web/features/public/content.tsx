import Link from "next/link";

// Fees copy lives once, in the homepage FAQ (#pricing). This is only the
// shared footer link row for in-app pages.
export function SiteLinks() {
  return (<>
    <Link href="/#creators">For creators</Link><Link href="/#agencies">For agencies</Link><Link href="/brand">For brands</Link>
    <Link href="/#pricing">Fees</Link><a href="mailto:joinfusio@gmail.com">Contact</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
  </>);
}
