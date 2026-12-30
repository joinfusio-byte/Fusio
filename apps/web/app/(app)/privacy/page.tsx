import { BUSINESS, CONTACT, UPDATED } from "../../legal";
import { indexing } from "../../../lib/site";

export const metadata = { title: "Privacy notice - Fusio", robots: { index: indexing } };

export default function Privacy() {
  return (<>
    <h1>Privacy notice</h1>
    <p className="muted">Draft, not yet checked by a lawyer. Last updated {UPDATED}.</p>
    <section className="card col">
      <h2>Who we are</h2>
      <p>Fusio is run by {BUSINESS}. For questions, requests or complaints, write to {CONTACT}.</p>
    </section>
    <section className="card col">
      <h2>What we collect</h2>
      <p>Account: you sign in with Google. We receive your name, email address and profile picture link from your Google account. We use them only to create your account and sign you in. We do not see your Google password or anything else in that account.</p>
      <p>Verified agencies can open your creator profile (without your phone number) if they have its link, whether or not you applied to them. Creator profile: area, niche, Instagram username, follower count, average reel views and engagement rate (optional), profile photo (optional), about text, portfolio links, rates and phone number.</p>
      <p>Agencies: name, about text, website, logo and team members with their roles.</p>
      <p>Instagram check (optional): if you ask for one, an administrator looks for a code in your Instagram bio.</p>
      <p>Connect Instagram (optional): you sign in on Meta's own page, so Fusio never sees your password. We store your Instagram username, account ID, followers, reel views, engagement and an encrypted access key. Disconnect on your profile to delete the key and account ID; deleting your account removes them too.</p>
      <p>Activity: applications, quotes, messages, content links, community posts and replies, votes, reports, blocks, saved campaigns and reviews.</p>
      <p>Technical: request logs and your IP address, used for security and rate limits. Your browser keeps your sign-in and theme choice.</p>
    </section>
    <section className="card col">
      <h2>Why we use it</h2>
      <p>To run your account, match creators with agencies, keep a record of agreed work and protect the service from misuse. We do not sell your data or use it for advertising.</p>
    </section>
    <section className="card col">
      <h2>Who can see it</h2>
      <p>An agency sees your name, profile, quote and message when you apply to its campaign. It sees your phone number only if it selects you. Average ratings are visible to other users.</p>
      <p>A campaign may have a PR, invited by the agency or brand, who makes a shortlist of creators. The PR can find a Fusio profile by its exact Instagram username, without the phone number. The PR may also add someone who is not on Fusio, with their name, Instagram username, link, follower figures, niche, area, price and notes. The agency or brand team sees the shortlist. To have your details removed from one, write to {CONTACT}.</p>
      <p>Work Passport: built from your finished work on Fusio, with the brand, city, deliverable, whether payment was on time, rating and live post link. You see it, and so do verified agencies and brands on your profile. A PR who adds you to a shortlist sees how many jobs you completed and how many were paid on time, but no rating.</p>
      <p>Media kit (off until you turn it on): anyone with the link can see your name, photo, niche, area, follower count, lowest rate, portfolio links and Work Passport summary. Your phone number is not added. Turning it off or making a new link stops the old link, but we cannot take back copies or screenshots that others made.</p>
      <p>Invoices: we store what you enter (who it is billed to, the description, amount, and your GSTIN and GST rate if you add them) with your name. In the app only you can see them.</p>
      <p>Circles: anyone can see a circle and how many members it has. Members can read posts and replies there, with your name.</p>
      <p>Members of a campaign community can see what you post there. Fusio administrators can see reports and lists of users, agencies and campaigns. These lists do not show phone numbers or email addresses.</p>
      <p>Vercel hosts the service and Supabase stores the database and sign-ins. Cloudflare stores profile photos, agency logos and campaign cover photos. They process data for us, which may include processing outside India.</p>
    </section>
    <section className="card col">
      <h2>How long we keep it</h2>
      <p>Until you delete your account. You can do that on your profile page. Your photo, contact details, sign-in, post text, media kit link and invoices are then removed, so save any invoice you need first. Records of applications with their quotes, status changes, payments, ratings, reports and administrator actions are kept without your name. Copies in backups and logs remain until they expire.</p>
    </section>
    <section className="card col">
      <h2>Your choices</h2>
      <p>You can see and correct your profile in the app. You can download your data on your profile page. The download does not include shortlist details or notes that a PR wrote about you. To ask for those, a correction, deletion or to withdraw consent, write to {CONTACT}.</p>
      <p>Fusio is for people aged 18 or over.</p>
    </section>
  </>);
}
