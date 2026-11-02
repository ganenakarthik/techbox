"use client";

import React from "react";

interface RexFormattedMessageProps {
  content: string;
  className?: string;
  variant?: "dark" | "light";
}

/**
 * Parses inline markdown formatted text (bold, code, links, bullets)
 * and renders clean, styled semantic React elements without raw asterisks.
 */
function parseInlineFormatting(text: string, isLight: boolean): React.ReactNode[] {
  // Regex matches `code`, **bold**, or plain text
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return tokens.map((token, index) => {
    if (!token) return null;

    // Inline code `...`
    if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
      const code = token.slice(1, -1);
      return (
        <code
          key={index}
          className={`font-mono text-[11px] px-1.5 py-0.5 rounded font-semibold ${
            isLight
              ? "bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/20"
              : "bg-white/10 text-[#FF8A24] border border-white/10"
          }`}
        >
          {code}
        </code>
      );
    }

    // Bold text **...**
    if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
      const boldText = token.slice(2, -2);
      return (
        <strong
          key={index}
          className={`font-bold ${isLight ? "text-[#171717]" : "text-white"}`}
        >
          {boldText}
        </strong>
      );
    }

    // Clean up any remaining stray asterisks
    const cleaned = token.replace(/\*\*/g, "");
    return <span key={index}>{cleaned}</span>;
  });
}

export const RexFormattedMessage: React.FC<RexFormattedMessageProps> = ({
  content,
  className = "",
  variant = "light",
}) => {
  if (!content) return null;

  const isLight = variant === "light";
  const lines = content.split("\n");

  return (
    <div className={`space-y-2 leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        // Section Headers (### Header or ## Header)
        if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
          const headerText = trimmed.replace(/^#{2,3}\s+/, "");
          return (
            <div
              key={idx}
              className={`font-heading font-extrabold text-xs sm:text-sm pt-2 pb-0.5 flex items-center gap-1.5 ${
                isLight ? "text-[#171717]" : "text-[#FF8A24]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
              {parseInlineFormatting(headerText, isLight)}
            </div>
          );
        }

        // Bullet points (• or - or *)
        if (trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const bulletText = trimmed.replace(/^[•\-\*]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] pl-1">
              <span className="text-[#FF6A00] font-bold shrink-0 mt-0.5">•</span>
              <span className="flex-1 leading-snug">
                {parseInlineFormatting(bulletText, isLight)}
              </span>
            </div>
          );
        }

        // Numbered items (1. 2. etc)
        const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
        if (numMatch) {
          const [, num, itemText] = numMatch;
          return (
            <div key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] pl-1">
              <span
                className={`font-mono text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 mt-0.5 ${
                  isLight ? "bg-[#FF6A00]/10 text-[#FF6A00]" : "bg-white/10 text-white"
                }`}
              >
                {num}
              </span>
              <span className="flex-1 leading-snug">
                {parseInlineFormatting(itemText, isLight)}
              </span>
            </div>
          );
        }

        // Standard Paragraph
        return (
          <p key={idx} className="text-xs sm:text-[13px] leading-relaxed">
            {parseInlineFormatting(trimmed, isLight)}
          </p>
        );
      })}
    </div>
  );
};
