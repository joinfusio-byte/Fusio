import { FormGuard } from "@fusio/ui";
// Cascade contract: tokens (globals) -> premium -> components -> controls
// -> feedback -> base (shell defaults) -> shell.css / feature CSS, which
// win on their own screens. Keep base last in this list.
import "@fusio/ui/components.css";
import "@fusio/ui/controls.css";
import "@fusio/ui/feedback.css";
import "@fusio/ui/base.css";
import { SiteFooter } from "./site-footer";
import { Shell } from "../../features/shell/shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const footer = <SiteFooter />;
  return <><Shell footer={footer}>{children}</Shell><FormGuard /></>;
}
