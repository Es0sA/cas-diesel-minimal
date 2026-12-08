import React, { useState, useEffect } from 'react';

// Shared layout for long legal documents (Privacy Policy, Terms and Conditions).
// Uses the same container width as the site header and footer so the document
// lines up with the logo on the left and the footer on the right, instead of
// floating in a narrow centred column. Plain headings and paragraphs, a plain
// contents list on the left, no boxes, icons or accent colours.
//
// props:
//   title        document title
//   subtitle     one short line under the title
//   updated      e.g. "Effective 17 October 2026"
//   sections     [{ id, heading, body }]   body is a node (paragraphs, lists)
//   footer       optional node shown after the last section
export default function LegalLayout({ title, subtitle, updated, sections, footer }) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  // Highlight the section being read in the contents list.
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id)),
      { rootMargin: '-8% 0px -72% 0px', threshold: 0 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [sections]);

  const jump = (e, id) => {
    if (e) e.preventDefault();
    const t = document.getElementById(id);
    if (!t) return;
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="bg-white text-[#1d1d1f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title block, left-aligned with the logo */}
        <header className="pt-12 sm:pt-16 pb-8 sm:pb-10 border-b border-[#d2d2d7]">
          <h1 className="text-[34px] sm:text-5xl font-semibold tracking-[-0.015em] leading-[1.08]">{title}</h1>
          {subtitle && <p className="mt-4 text-lg sm:text-xl text-[#1d1d1f] max-w-3xl">{subtitle}</p>}
          {updated && <p className="mt-3 text-sm text-[#6e6e73]">{updated}</p>}
        </header>

        {/* Phone: a plain jump menu */}
        <div className="lg:hidden sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur border-b border-[#d2d2d7]">
          <label htmlFor="legal-jump" className="sr-only">Jump to section</label>
          <select
            id="legal-jump"
            value={activeId}
            onChange={(e) => jump(null, e.target.value)}
            className="w-full h-11 px-3 text-[15px] text-[#1d1d1f] bg-white border border-[#d2d2d7] rounded-lg"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>{s.heading}</option>
            ))}
          </select>
        </div>

        <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16 xl:gap-24 py-10 sm:py-12">
          {/* Desktop: plain contents list */}
          <aside className="hidden lg:block">
            <nav aria-label="Contents" className="sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] mb-3">On this page</p>
              <ul className="space-y-0.5">
                {sections.map((s) => {
                  const on = activeId === s.id;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => jump(e, s.id)}
                        className={`block py-1.5 text-[15px] leading-snug transition-colors ${
                          on ? 'text-[#1d1d1f] font-semibold' : 'text-[#06c] hover:underline'
                        }`}
                      >
                        {s.heading}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Document, capped at a readable line length */}
          <main className="min-w-0">
            <div className="max-w-[75ch] space-y-10 sm:space-y-12">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-24">
                  <h2 className="text-[22px] sm:text-2xl font-semibold tracking-[-0.01em] leading-snug">{s.heading}</h2>
                  <div className="mt-3 text-[17px] sm:text-[18px] leading-[1.6] text-[#1d1d1f] space-y-4">
                    {s.body}
                  </div>
                </section>
              ))}

              {footer && (
                <div className="pt-6 border-t border-[#d2d2d7] text-[15px] leading-relaxed text-[#6e6e73]">{footer}</div>
              )}

              <div className="text-[15px]">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-[#06c] hover:underline"
                >
                  Back to top
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

// Inline helpers so pages stay readable. Plain, borderless.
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
