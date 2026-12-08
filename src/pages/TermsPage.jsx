import React from 'react';
import { TERMS_SECTIONS } from '../lib/legalText';
import { LEGAL } from '../config';
import { usePageTitle } from '../lib/usePageTitle';
import LegalLayout, { A } from '../components/LegalLayout';

// The wording of every clause lives in lib/legalText.js and is shown here
// unchanged. Clause numbers stay in the headings because the clauses refer
// to one another by number (for example "sections 5, 6 and 8").
const SECTIONS = TERMS_SECTIONS.map(([rawTitle, text], idx) => {
  const match = rawTitle.match(/^(\d+)\.\s*(.*)$/);
  const n = match ? match[1] : String(idx + 1);
  const heading = match ? match[2] : rawTitle;
  return {
    id: `section-${n}`,
    heading: `${n}. ${heading}`,
    body: <p>{text}</p>
  };
});

export default function TermsPage() {
  usePageTitle(
    'Terms & Conditions',
    'The terms that apply to buying and selling bulk diesel on CAS Diesel, including how escrow payments, delivery checks and disputes work.'
  );

  return (
    <LegalLayout
      title="Terms and Conditions"
      subtitle="The terms that apply when you use CAS Diesel."
      updated={`Effective ${LEGAL.lastUpdated}`}
      sections={[
        {
          id: 'agreement',
          heading: 'Agreement',
          body: (
            <p>
              Please review these Terms and Conditions carefully prior to participating in the CAS Diesel marketplace. By registering an account, submitting an RFQ, funding escrow, or accepting a dispatch order, you agree to be legally bound by these terms.
            </p>
          )
        },
        ...SECTIONS
      ]}
      footer={
        <>
          How we handle personal data is explained in our <A href="/privacy">Privacy Policy</A>. <A href="/">Back to home</A>
        </>
      }
    />
  );
}
