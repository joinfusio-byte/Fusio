// Phosphor icons under the names the screens already use.
import { House, Megaphone, ChatCircle, Briefcase, UserRound, Search, Plus, Users, ChevronUp, ChevronDown, Heart, BellIcon, Check, Send, CheckCircle, Bookmark, ClipboardList, MapPin, Star, CaretRight } from "@fusio/ui";

const icons = { home: House, campaigns: Megaphone, community: ChatCircle, mine: Briefcase, profile: UserRound, search: Search, plus: Plus, people: Users, up: ChevronUp, down: ChevronDown, heart: Heart, bell: BellIcon, check: Check, send: Send, done: CheckCircle, bookmark: Bookmark, clipboard: ClipboardList, pin: MapPin, star: Star, chevron: CaretRight };
export type IconName = keyof typeof icons;
export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph size={20} aria-hidden />;
}
