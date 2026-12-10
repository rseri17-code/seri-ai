"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { architectingIntelligence } from "@/content/architecting-intelligence";
import site from "@/content/site-config.json";

/**
 * Five destinations, by the 2026-08-30 homepage ruling. The wordmark is the Home link, and
 * Ask sits outside this list as a secondary utility action.
 *
 * Dropped from the bar but still reachable, so nothing is orphaned: /resume and /background from
 * the homepage career arc and About; /investigation-room from the hero CTA, the flagship preview
 * and /framework; /patterns from the homepage Selected ideas.
 */
const primaryNav = [
  { href: "/work", label: "Work" },
  { href: "/framework", label: "Framework" },
  { href: "/library", label: "Writing" },
  { href: "/background", label: "About" },
  { href: "/contact", label: "Contact" }
];

export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const isActive = (href: string) => pathname === href
    || pathname.startsWith(`${href}/`)
    || (href === "/library" && (pathname === "/ideas" || pathname.startsWith("/ideas/")));

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const navLinkClass = (href: string) => `nav-link ${isActive(href) ? "nav-link-active" : "nav-link-idle"}`;

  return (
    <header className="publication-header sticky top-0 z-50">
      <nav
        aria-label="Primary navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape" && isMenuOpen) {
            setIsMenuOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="publication-width flex items-center justify-between gap-3 py-3">
          <Link href="/" className="flex min-h-[44px] min-w-0 shrink items-center gap-3">
            <span className="publication-wordmark">{site.name}</span>
            <span className="publication-byline min-w-0">
              <span className="block truncate">{site.owner}</span>
              <span className="hidden truncate text-xs sm:block">{architectingIntelligence.title}</span>
            </span>
          </Link>
          <div className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : isActive(item.href) ? "location" : undefined}
                className={navLinkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/ask"
              aria-label="Ask the public record"
              className="publication-nav-action inline-flex min-h-[44px] items-center whitespace-nowrap px-3 py-2 text-sm font-semibold sm:px-4"
            >
              <span>Ask</span>
            </Link>
            <button
              ref={menuButton}
              type="button"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="publication-nav-action inline-flex h-11 w-11 items-center justify-center lg:hidden"
            >
              {isMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div id="mobile-navigation" className={`${isMenuOpen ? "block" : "hidden"} publication-menu lg:hidden`}>
          <div className="publication-width grid grid-cols-2 gap-2 py-3 sm:grid-cols-3">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                aria-current={pathname === item.href ? "page" : isActive(item.href) ? "location" : undefined}
                className={navLinkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
