import {
  LayoutDashboard, Search, BookOpen, ScrollText, Quote, BookMarked,
  CalendarRange, ClipboardCheck, Library, NotebookPen, ListTodo, ShieldAlert,
  Clock, Users, Globe, Lightbulb, Clapperboard, Film, BookCopy, LayoutTemplate,
  GitBranch, Network, DatabaseBackup, Settings, Bot, Video, type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Arabic label shown subtly where meaningful. */
  arabic?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
      { title: "Global Search", href: "/search", icon: Search },
    ],
  },
  {
    label: "Learn",
    items: [
      { title: "Topics", href: "/topics", icon: BookOpen },
      { title: "Qur'an Index", href: "/quran", icon: Quote, arabic: "القرآن" },
      { title: "Hadith Index", href: "/hadith", icon: ScrollText, arabic: "الحديث" },
      { title: "Glossary", href: "/glossary", icon: BookMarked },
      { title: "104-Week Roadmap", href: "/roadmap", icon: CalendarRange },
      { title: "Weekly Reviews", href: "/reviews", icon: ClipboardCheck },
    ],
  },
  {
    label: "Research",
    items: [
      { title: "Source Library", href: "/sources", icon: Library },
      { title: "Source Notes", href: "/notes", icon: NotebookPen },
      { title: "Research Queue", href: "/research", icon: ListTodo },
      { title: "Claims Register", href: "/claims", icon: ShieldAlert },
    ],
  },
  {
    label: "History",
    items: [
      { title: "Timeline", href: "/timeline", icon: Clock },
      { title: "Entities", href: "/entities", icon: Users },
      { title: "Religions & Cultures", href: "/religions", icon: Globe },
    ],
  },
  {
    label: "Studio",
    items: [
      { title: "Videos", href: "/studio/videos", icon: Video },
    ],
  },
  {
    label: "Publish",
    items: [
      { title: "Content Ideas", href: "/ideas", icon: Lightbulb },
      { title: "Shorts Pipeline", href: "/shorts", icon: Clapperboard },
      { title: "Long-Form Pipeline", href: "/longform", icon: Film },
      { title: "Publications", href: "/publications", icon: BookCopy },
      { title: "Content Templates", href: "/templates", icon: LayoutTemplate },
    ],
  },
  {
    label: "Governance",
    items: [
      { title: "Decision Log", href: "/decisions", icon: GitBranch },
      { title: "Taxonomy", href: "/taxonomy", icon: Network },
      { title: "Import & Backup", href: "/admin", icon: DatabaseBackup },
      { title: "AI Models", href: "/settings/ai", icon: Bot },
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

/** Flat list for the command palette + breadcrumb resolution. */
export const NAV_FLAT: NavItem[] = NAV.flatMap((g) => g.items);

export function titleForPath(path: string): string {
  const item = NAV_FLAT.find((i) => i.href === path);
  if (item) return item.title;
  // try the section root, e.g. /topics/abc → Topics
  const root = "/" + path.split("/").filter(Boolean)[0];
  return NAV_FLAT.find((i) => i.href === root)?.title ?? "Detail";
}
