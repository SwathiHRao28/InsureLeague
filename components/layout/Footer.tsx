import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Mail, Phone, MapPin, Linkedin } from "lucide-react";
import { corporateNav, individualNav } from "@/data/navigation";
import { BUSINESS, OFFICE_ADDRESS_LINES } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1fr_1.1fr_0.9fr_1.5fr]">
        <div>
          <Logo size="sm" />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            IRDAI-approved Insurance Marketing Firm offering corporate and individual insurance
            advisory, risk management, and strategic protection solutions.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Corporate</h3>
          <ul className="mt-4 space-y-2.5">
            {corporateNav.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Individuals</h3>
          <ul className="mt-4 space-y-2.5">
            {individualNav.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Get in touch</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="space-y-1">
                <a href="tel:+919845231663" className="block hover:text-primary">
                  +91 98452 31663
                </a>
                <a href="tel:+919900600661" className="block hover:text-primary">
                  +91 99006 00661
                </a>
                <a href="tel:+918023560205" className="block hover:text-primary">
                  +91 80 2356 0205
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a href="mailto:info@insureleague.com" className="hover:text-primary">
                info@insureleague.com
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a
                href="https://maps.app.goo.gl/wL4PTLL2TmEDZHPf6"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                {OFFICE_ADDRESS_LINES.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Linkedin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a href={BUSINESS.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="container-page pt-6 text-center text-xs text-muted-foreground sm:text-left">
          *All insurance policies are subject to insurers&apos; underwriting guidelines, terms and
          conditions.
        </p>
        <div className="container-page flex flex-col items-center justify-between gap-3 pb-6 pt-3 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {year} InsureLeague. All rights reserved. IRDAI Registration No. IMF187123560320210407.
          </p>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <Link href="/privacy-policy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
