import { BUSINESS, CONTACT, UPDATED } from "../../legal";
import { indexing } from "../../../lib/site";

export const metadata = { title: "Terms of use - Fusio", robots: { index: indexing } };

export default function Terms() {
  return (<>
    <h1>Terms of use</h1>
    <p className="muted">Draft, not yet checked by a lawyer. Last updated {UPDATED}.</p>
    <section className="card col">
      <h2>The service</h2>
      <p>Fusio, run by {BUSINESS}, lets agencies publish campaigns and creators apply to them. You must be 18 or over to use it.</p>
    </section>
    <section className="card col">
      <h2>Your account</h2>
      <p>Give accurate information, keep the Google account you sign in with secure and do not use another person&apos;s account.</p>
    </section>
    <section className="card col">
      <h2>Work and payment</h2>
      <p>Agreements about work and payment are between the agency and the creator. Fusio does not hold or move money. Marking work as paid is only a record.</p>
    </section>
    <section className="card col">
      <h2>Work Passport and media kit</h2>
      <p>The Work Passport reflects records made on Fusio, including what agencies and brands marked. It is not a guarantee about anyone. Follower counts and rates are your own unless marked as checked. Only share a media kit with details you are allowed to share.</p>
    </section>
    <section className="card col">
      <h2>Invoices</h2>
      <p>You make your own invoices and are responsible for what they say, including your tax details and any GST. Fusio does not check a GSTIN, give tax advice, send the invoice or collect the money.</p>
    </section>
    <section className="card col">
      <h2>PR shortlists</h2>
      <p>An agency or brand that invites a PR is responsible for that invite. A PR must only add details they are allowed to share.</p>
    </section>
    <section className="card col">
      <h2>Content</h2>
      <p>You are responsible for what you post and submit. Do not post anything unlawful, abusive, misleading or that you have no right to share. Label paid promotions as the law and advertising rules require.</p>
    </section>
    <section className="card col">
      <h2>Moderation</h2>
      <p>We may remove content, withdraw verification or close accounts that break these terms.</p>
    </section>
    <section className="card col">
      <h2>Our responsibility</h2>
      <p>The service is provided as it is and may be unavailable at times. Nothing here limits rights that the law does not allow us to limit.</p>
    </section>
    <section className="card col">
      <h2>Contact</h2>
      <p>Write to {CONTACT}.</p>
    </section>
  </>);
}
