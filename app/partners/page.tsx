import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Our Partners",
  description: "InsureLeague works with a panel of leading insurers to give you independent, unbiased recommendations.",
  path: "/partners",
});

type Partner = { name: string; logo?: string };

// Logos live in public/images/partners, named after the partner (e.g. "axis-max-life.png").
// Drop a file in with the right name and it appears; until then the partner's initial is shown.
const LOGO_DIR = path.join(process.cwd(), "public", "images", "partners");
const logoFiles = fs.existsSync(LOGO_DIR) ? fs.readdirSync(LOGO_DIR) : [];

function withLogos(names: string[]): Partner[] {
  return names.map((name) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const logo = logoFiles.find((file) => /\.(png|jpe?g|webp|svg)$/i.test(file) && file.replace(/\.[^.]+$/, "") === slug);
    return { name, logo };
  });
}

const partners = withLogos([
  "Axis Max Life",
  "ICICI Life",
  "HDFC Life",
  "LIC",
  "Tata AIG",
  "ICICI Lombard",
  "HDFC Ergo",
  "Care Health",
  "Star Health",
  "Niva Bupa",
  "ICICI Pension Fund",
]);
const memberships = withLogos(["FKCCI", "BNI"]);

export default function PartnersPage() {
  return (
    <div>
      <PageHero
        eyebrow="Our Network"
        title="A panel of leading insurers"
        description={
          <>
            We work across a wide panel of insurers so our recommendations are based on fit, not
            affiliation.
          </>
        }
      />

      <section className="section-padding">
        <Reveal className="container-page space-y-12">
          <PartnerGroup title="Partners" partners={partners} />
          <PartnerGroup title="Members of" partners={memberships} />

          <div className="flex items-start gap-3 rounded-2xl bg-muted p-6">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              The insurers featured on this page represent our partner network and do not
              constitute an endorsement or recommendation of any specific insurer or product. We do
              not promote or push a particular insurance solution; options are evaluated and
              compared based on your individual requirements, coverage needs, and suitability.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function PartnerGroup({ title, partners }: { title: string; partners: Partner[] }) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="flex-1 border-t border-border" />
        <h2 className="eyebrow text-center">{title}</h2>
        <span className="flex-1 border-t border-border" />
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-4 sm:gap-6">
        {partners.map((partner) => (
          <div
            key={partner.name}
            className="flex h-36 w-[calc(50%-0.5rem)] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-white px-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]"
          >
            {partner.logo ? (
              <span className="relative h-16 w-full max-w-[10rem]">
                <Image
                  src={`/images/partners/${partner.logo}`}
                  alt={`${partner.name} logo`}
                  fill
                  sizes="160px"
                  unoptimized={partner.logo.endsWith(".svg")}
                  className="object-contain"
                />
              </span>
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl font-bold text-primary">
                {partner.name.charAt(0)}
              </span>
            )}
            <span className="text-sm font-semibold text-foreground">{partner.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

