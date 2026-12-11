"use client";

import React from "react";
import {
  Globe,
  Layers,
  Building2,
  Server,
  Wrench,
  Compass,
  BookOpen,
} from "lucide-react";
import { ServiceItem } from "@/data/portfolio";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

function ServiceIcon({ iconKey }: { iconKey: ServiceItem["iconKey"] }) {
  const props = { className: "w-4 h-4 text-antique-leather shrink-0" };
  switch (iconKey) {
    case "globe":
      return <Globe {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "building":
      return <Building2 {...props} />;
    case "server":
      return <Server {...props} />;
    case "wrench":
      return <Wrench {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "book":
      return <BookOpen {...props} />;
  }
}

function CraftsmanServiceCard({ service }: { service: ServiceItem }) {
  return (
    <article className="border border-faded-sepia/45 bg-old-paper/25 p-2.5 rounded-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-chapter text-xs text-antique-leather font-semibold">
            {service.roman}
          </span>
          <h3 className="font-heading font-bold text-[15px] text-dark-ink">
            {service.title}
          </h3>
        </div>
        <div className="p-1 border border-faded-sepia/40 bg-vintage-cream/60 rounded-sm">
          <ServiceIcon iconKey={service.iconKey} />
        </div>
      </div>
      <p className="mt-1 font-body text-[11.5px] leading-relaxed text-dark-ink/90">
        {service.description}
      </p>
      <p className="mt-1 font-hand text-xs text-muted-brown">
        ✦ {service.craftNote}
      </p>
    </article>
  );
}

export function ServicesChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const firstFour = portfolioData.services.slice(0, 4);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter VI · Services
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.14em] text-dark-ink mt-0.5">
            WHAT I CAN CREATE
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <p className="font-fell italic text-xs text-muted-brown text-center mb-2.5">
          Craftsman&apos;s Catalogue of Digital Works &amp; Web Commissions
        </p>

        <div className="space-y-2">
          {firstFour.map((srv) => (
            <CraftsmanServiceCard key={srv.id} service={srv} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ServicesChapterRight({
  onJumpToContact,
}: {
  onJumpToContact: () => void;
}) {
  const { portfolio: portfolioData } = usePortfolioData();
  const remaining = portfolioData.services.slice(4);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1 mb-2.5">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Stewardship, Guidance &amp; Mentorship
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Catalogue V-B
          </span>
        </div>

        <div className="space-y-2.5">
          {remaining.map((srv) => (
            <CraftsmanServiceCard key={srv.id} service={srv} />
          ))}
        </div>
      </div>

      <div className="mt-3 p-3 border border-antique-leather/50 bg-vintage-cream/40 text-center space-y-2">
        <p className="font-fell italic text-xs text-dark-ink">
          Have a website, web application, or training initiative in mind?
        </p>
        <button
          type="button"
          onClick={onJumpToContact}
          className="px-4 py-1.5 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream hover:bg-deep-leather transition-colors font-chapter text-[10px] tracking-[0.18em]"
        >
          INQUIRE IN FINAL CHAPTER →
        </button>
      </div>
    </div>
  );
}
