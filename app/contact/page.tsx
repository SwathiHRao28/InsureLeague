import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Phone, Mail, MapPin, Clock, Navigation, Linkedin } from "lucide-react";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { BUSINESS, OFFICE_ADDRESS_LINES } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description: "Get in touch with InsureLeague for corporate or individual insurance advisory.",
  path: "/contact",
});

const OFFICE_ADDRESS = OFFICE_ADDRESS_LINES.join("\n");
const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=" + encodeURIComponent(OFFICE_ADDRESS_LINES.join(" ")) + "&output=embed";
const MAPS_LINK = "https://maps.app.goo.gl/wL4PTLL2TmEDZHPf6";

type Detail = { icon: typeof Phone; label: string; items: { value: string; href?: string }[] };

const details: Detail[] = [
  {
    icon: Phone,
    label: "Phone",
    items: [
      { value: "+91 98452 31663", href: "tel:+919845231663" },
      { value: "+91 99006 00661", href: "tel:+919900600661" },
      { value: "+91 80 2356 0205", href: "tel:+918023560205" },
    ],
  },
  { icon: Mail, label: "Email", items: [{ value: "info@insureleague.com", href: "mailto:info@insureleague.com" }] },
  { icon: MapPin, label: "Office", items: [{ value: OFFICE_ADDRESS }] },
  { icon: Linkedin, label: "LinkedIn", items: [{ value: "linkedin.com/company/insureleague", href: BUSINESS.linkedinUrl }] },
  { icon: Clock, label: "Hours", items: [{ value: "Mon – Sat, 9 AM – 7 PM" }] },
];

export default function ContactPage() {
  return (
    <div className="section-padding section-tint">
      <div className="container-page grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">We&apos;d love to hear from you</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Reach out directly, or fill in the form and we&apos;ll call you back.
          </p>

          <div className="relative mt-8 overflow-hidden rounded-3xl border border-border">
            <iframe
              src={MAPS_EMBED_URL}
              className="h-72 w-full grayscale-[15%]"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="InsureLeague office location"
            />
            <a
              href={MAPS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute left-4 top-4 max-w-[75%] rounded-2xl bg-white p-4 shadow-lg"
            >
              <p className="text-sm font-semibold text-foreground">InsureLeague</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">{OFFICE_ADDRESS}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <Navigation className="h-3 w-3" /> Get directions
              </span>
            </a>
          </div>

          <ul className="mt-8 space-y-5">
            {details.map((d) => (
              <li key={d.label} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                  <d.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{d.label}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {d.items.map((item) =>
                      item.href ? (
                        <a
                          key={item.value}
                          href={item.href}
                          {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="text-sm font-medium text-foreground hover:text-primary"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p key={item.value} className="whitespace-pre-line text-sm font-medium leading-relaxed text-foreground">
                          {item.value}
                        </p>
                      )
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-8">
            <CallbackForm />
          </div>
        </div>
      </div>
    </div>
  );
}
