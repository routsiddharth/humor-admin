"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS = {
  overview: "M3 13h4v8H3zM10 3h4v18h-4zM17 8h4v13h-4z",
  media: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z",
};

const LINKS = [
  { href: "/", label: "Overview", icon: ICONS.overview, note: null },
  { href: "/media", label: "AI media", icon: ICONS.media, note: "edit" },
] as const;

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="ad-subnav" aria-label="Admin">
      <span className="ad-subnav__label">Admin</span>
      {LINKS.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link key={link.href} href={link.href} className="ad-subnav__link" aria-current={active ? "page" : undefined}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={link.icon} />
            </svg>
            {link.label}
            {link.note ? <span className="ad-subnav__note">{link.note}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
