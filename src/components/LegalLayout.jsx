import React from 'react';

// Shared layout for long legal documents (Privacy Policy, Terms and Conditions).
// Modelled on the calm document style of Apple's legal pages: one centred
// reading column, a large title, a single hairline, plain headings, plain
// paragraphs. No sidebar, cards, icons or accent colours.
//
// props:
//   title        document title
//   subtitle     one short line under the title
//   updated      e.g. "Effective 17 October 2026"
//   sections     [{ id, heading, body }]   body is a node (paragraphs, lists)
//   footer       optional node shown after the last section
export default function LegalLayout({ title, subtitle, updated, sections, footer }) {
  return (
    <div className="bg-white text-[#1d1d1f] min-h-screen print:min-h-0">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8">
        {/* Title block */}
        <header className="pt-14 sm:pt-20 pb-10 sm:pb-12 text-center border-b border-[#d2d2d7]">
          <h1 className="text-[34px] sm:text-5xl font-semibold tracking-[-0.015em] leading-[1.08]">{title}</h1>
          {subtitle && <p className="mt-4 text-lg sm:text-xl text-[#1d1d1f]">{subtitle}</p>}
          {updated && <p className="mt-3 text-sm text-[#6e6e73]">{updated}</p>}
        </header>

        {/* Document */}
        <main className="pt-10 sm:pt-12 pb-16 sm:pb-24">
          <div className="space-y-10 sm:space-y-12">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-6 print:break-inside-avoid">
                <h2 className="text-[22px] sm:text-2xl font-semibold tracking-[-0.01em] leading-snug">{s.heading}</h2>
                <div className="mt-3 text-[17px] sm:text-[19px] leading-[1.55] text-[#1d1d1f] space-y-4">
                  {s.body}
                </div>
              </section>
            ))}
          </div>

          {footer && (
            <div className="mt-14 pt-6 border-t border-[#d2d2d7] text-[15px] leading-relaxed text-[#6e6e73]">{footer}</div>
          )}

          <div className="mt-8 flex items-center justify-between text-[15px] print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="text-[#06c] hover:underline"
            >
              Print this page
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[#06c] hover:underline"
            >
              Back to top
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

// Inline helpers so pages stay readable. Plain, borderless, Apple-like.
export const A = ({ href, children }) => (
  <a href={href} className="text-[#06c] hover:underline">{children}</a>
);

export const Bullets = ({ items }) => (
  <ul className="list-disc pl-6 space-y-2 marker:text-[#86868b]">
    {items.map((t, i) => <li key={i}>{t}</li>)}
  </ul>
);

// "Label. Text" lead-in paragraphs, replacing the old bordered table rows.
export const Lead = ({ items }) => (
  <>
    {items.map(([label, text]) => (
      <p key={label}>
        <span className="font-semibold">{label}.</span> {text}
      </p>
    ))}
  </>
);
