import "@fusio/ui/components.css";
import "@fusio/ui/controls.css";
import "@fusio/ui/feedback.css";
import "@fusio/ui/base.css";
import { PublicHome } from "../features/public/home";

const title = "Fusio - creator campaigns";
const description = "Paid and barter campaigns for creators, agencies and local businesses.";
export const metadata = { title, description, openGraph: { title, description, images: ["/icon-512.png"] } };

export default function Page() { return <PublicHome />; }
