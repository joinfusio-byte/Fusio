import { LegalPage, type LegalSection } from "../../../../features/public/legal";
import { BUSINESS, CONTACT, UPDATED } from "../../../legal";
import { indexing } from "../../../../lib/site";

export const metadata = { title: "Terms of use - Fusio", robots: { index: indexing } };

const sections: LegalSection[] = [
  ["The service", `Fusio, run by ${BUSINESS}, lets agencies publish campaigns and creators apply to them. You must be 18 or over to use it.`],
  ["Your account", `Give accurate information, keep the Google account you sign in with secure and do not use another person's account.`],
  ["Work and payment", `Agreements about work and payment are between the agency and the creator. Fusio does not hold or move money. Marking work as paid is only a record.`],
  ["Work Passport and media kit", `The Work Passport reflects records made on Fusio, including what agencies and brands marked. It is not a guarantee about anyone. Follower counts and rates are your own unless marked as checked. Only share a media kit with details you are allowed to share.`],
  ["Invoices", `You make your own invoices and are responsible for what they say, including your tax details and any GST. Fusio does not check a GSTIN, give tax advice, send the invoice or collect the money.`],
  ["PR shortlists", `An agency or brand that invites a PR to a campaign sheet is responsible for that invite. An approved PR who runs their own shortlists must only add details they are allowed to share, and a creator's payment details are shared with a brand or agency only after that creator approves. Campaigns a PR posts appear only inside the Circle they pick, never publicly or on Discover.`],
  ["Content", `You are responsible for what you post and submit. Do not post anything unlawful, abusive, misleading or that you have no right to share. Label paid promotions as the law and advertising rules require.`],
  ["Moderation", `We may remove content, withdraw verification or close accounts that break these terms.`],
  ["Our responsibility", `The service is provided as it is and may be unavailable at times. Nothing here limits rights that the law does not allow us to limit.`],
  ["Contact", `Write to ${CONTACT}.`],
];

export default function Terms() {
  return <LegalPage title="Terms of use" updated={UPDATED} sections={sections} />;
}
