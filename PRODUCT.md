# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: procurement and operations managers at Nigerian companies that burn bulk diesel (AGO): factories, mills, estates, fleets. They buy in large volumes, often pay advance deposits to depot marketers on trust, and have been burned by it. They reach the page mostly on a phone, often arriving from a WhatsApp link.

Secondary: NMDPRA-licensed depot marketers (vendors) who want verified corporate demand and guaranteed payment.

Job on this page: decide in seconds whether CAS Diesel is real, then leave a name, WhatsApp number and email to get early access before public launch.

## Product Purpose

CAS Diesel is a B2B bulk diesel marketplace for Nigeria with geofenced escrow. A buyer posts a need, licensed marketers quote, the buyer's money is locked in escrow, and it is released only when the tanker's GPS enters 100 m of the buyer's discharge gate and delivery is confirmed. Pre-revenue, in pre-launch. The waitlist exists to collect founding buyers and vendors before public launch. Success: a qualified buyer or vendor leaves reachable contact details.

## Positioning

Payment moves only when the diesel arrives. The escrow is tied to a physical event (the tanker reaching a mapped gate), not to a promise. A broker or marketplace without geofenced release could not truthfully say this.

## Operating Context

Real depot world: loading tickets, waybills, batch test certificates, NMDPRA licences, calibrated tankers, depot gates. Depots served: Apapa, Ibafon / Tin Can, Port Harcourt, Warri, Oghara, Calabar. Delivery is verified against quantity and quality at the buyer's gate.

## Capabilities and Constraints

- Waitlist form posts to a Cloudflare Worker proxy (waitlist.casdiesel.com) with honeypot, per-IP rate limit, duplicate-email rejection (409), validity checks (422) and origin check (403). All of that behaviour and the payload shape must be preserved.
- Required fields: full name, WhatsApp phone, email, consent. Optional: company, delivery state or supply depot, monthly volume, referral source. Role: Corporate Buyer or Vendor.
- Stack: React 18 + Vite + Tailwind 3, react-router. Hosted as static build (GitHub Pages style, build copies index.html to 404.html).
- Voice rules from the owner: no em dashes, no emojis, no AI-slop tone.
- Founder is male: no female-founder framing anywhere.

## Brand Commitments

Name: CAS Diesel (legal entity shown as CAS Diesel Logistics Ltd; parent CAS Holdings Nigeria). Existing mark: black rounded square with amber "CAS" wordmark text. Contact: info@casdiesel.com, Lagos, Nigeria.

## Evidence on Hand

- Real: the escrow mechanism, six depot names, the 100 m geofence, the document types (NMDPRA licence, batch test cert, loading ticket).
- One site photo, public/terminal-aerial.jpg (1376 px wide, looks synthetic, Mediterranean-style terminal). Not a Nigerian depot.
- Absent and must not be fabricated: customer names, testimonials, signup counts, "spots left" counters, volumes traded, revenue, press.

## Product Principles

1. Proof over promise: show the mechanism, never claim trust.
2. Mobile phone first: the pitch and the form are on the same first screen.
3. Real Nigerian downstream vocabulary, not generic fintech language.
4. No manufactured scarcity or invented social proof.
5. Asking for a phone number is a favour: keep the first step to three fields.

## Accessibility & Inclusion

Many buyers are 40 to 60 years old and on mid-range phones with variable data. Large type, strong contrast, 44 px touch targets, visible focus, reduced-motion respected, light page weight.
