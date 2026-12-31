import "@fusio/ui/components.css";
import "@fusio/ui/controls.css";
import "@fusio/ui/feedback.css";
import "@fusio/ui/base.css";
import { PublicHome } from "../features/public/home";

const title = "Fusio - creator campaigns in your city";
const description = "Same city. Real pay. Zero DM chase. Fusio connects creators, brands, agencies and PR with clear briefs, pay and deadlines before anyone says yes.";
export const metadata = { title, description, openGraph: { title, description, images: ["/icon-512.png"] } };

export default function Page() { return <PublicHome />; }
