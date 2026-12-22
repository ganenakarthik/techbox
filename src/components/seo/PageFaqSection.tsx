import React from "react";
import { buildFaqPageJsonLd, type FaqSchemaItem } from "@/lib/faqSchema";

interface PageFaqSectionProps {
  title?: string;
  subtitle?: string;
  items: FaqSchemaItem[];
  pageUrl?: string;
  includeSchema?: boolean;
  className?: string;
}

export function PageFaqSection({
  title = "Frequently Asked Questions",
  subtitle,
  items,
  pageUrl,
  includeSchema = false,
  className = "",
}: PageFaqSectionProps) {
  if (!items || items.length === 0) return null;

  const jsonLd = includeSchema && pageUrl ? buildFaqPageJsonLd(pageUrl, items) : null;

  return (
    <section className={`py-8 sm:py-10 ${className}`}>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <div className="space-y-5">
        <div className="space-y-1">
          <span className="text-[10px] sm:text-[11px] font-heading uppercase font-bold text-[#C44D00] tracking-wider block">
            Quick Answers
          </span>
          <h2 className="font-heading text-lg sm:text-2xl font-black text-[#171717]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#525252] font-sans max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <article
              key={item.question}
              className="rounded-2xl bg-white border border-[#171717]/8 p-5 shadow-2xs space-y-2"
            >
              <h3 className="font-heading text-sm sm:text-[15px] font-extrabold text-[#171717] leading-snug">
                {item.question}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#525252] font-sans leading-relaxed">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
