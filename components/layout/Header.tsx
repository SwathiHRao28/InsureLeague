"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useState } from "react";
import { ChevronDown, Home, Linkedin, LockKeyhole, Menu } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { BUSINESS } from "@/lib/site";
import {
  corporateNav,
  individualNav,
  galleryNav,
  primaryNavLinks,
  secondaryNavLinks,
  type NavGroup,
} from "@/data/navigation";
import { NavDropdown } from "./NavDropdown";
import { MobileMenu } from "./MobileMenu";

// Order of the dropdowns in the second header row; plain links follow them.
const dropdownGroups: NavGroup[] = [corporateNav, individualNav, galleryNav];

export function Header() {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="InsureLeague — Securing Lives, home"
          onClick={() => setOpenDropdown(null)}
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {primaryNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={BUSINESS.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-muted"
            aria-label="InsureLeague on LinkedIn"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            aria-label="Home"
          >
            <Home className="h-4 w-4" />
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            aria-label="Admin login"
          >
            <LockKeyhole className="h-4 w-4" />
          </Link>
          <Link
            href="/consultation"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            Request a callback
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <a
            href={BUSINESS.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg p-2 text-primary"
            aria-label="InsureLeague on LinkedIn"
          >
            <Linkedin className="h-5 w-5" />
          </a>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-foreground"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="hidden border-t border-border/70 bg-white lg:block">
        <div
          className="mx-auto flex h-11 max-w-7xl items-center gap-10 px-4 sm:px-6 lg:px-8"
          onMouseLeave={() => setOpenDropdown(null)}
        >
          {dropdownGroups.map((group) => (
            <div key={group.label} className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === group.label ? null : group.label)}
                className={cn(
                  "flex items-center gap-1.5 text-sm font-medium transition-colors",
                  openDropdown === group.label ? "text-primary" : "text-foreground/80 hover:text-primary"
                )}
                aria-expanded={openDropdown === group.label}
              >
                {group.label}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    openDropdown === group.label && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence>
                {openDropdown === group.label && <NavDropdown group={group} />}
              </AnimatePresence>
            </div>
          ))}

          {secondaryNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
