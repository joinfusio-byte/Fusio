import Link from "next/link";
import { AccountData } from "./account";
import { PhotoField } from "./photo";
import { InstagramCheck } from "./instagram";
import { DeleteAccount } from "./delete";
import { ProfileForm } from "./form";

export default function Profile() {
  return (<>
    <ProfileForm title="Your profile" />
    <PhotoField />
    <InstagramCheck />
    <div className="row" style={{ flexWrap: "wrap" }}>{[["/profile/preview", "View as agencies see it"], ["/notifications", "Notifications"], ["/saved", "Saved campaigns"], ["/deliverables", "Deliverables"]].map(([href, label]) => <Link key={href} className="btn btn-outline" href={href!}>{label}</Link>)}</div>
    <AccountData />
    <DeleteAccount />
  </>);
}
