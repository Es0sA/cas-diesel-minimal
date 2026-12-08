import React from 'react';
import { CONTACT, LEGAL } from '../config';
import { usePageTitle } from '../lib/usePageTitle';
import LegalLayout, { A, Bullets, Lead } from './LegalLayout';

const privacyContact = LEGAL.privacyEmail || CONTACT.email || 'support@casdiesel.com';

const SECTIONS = [
  {
    id: 'who-we-are',
    heading: 'Who We Are',
    body: (
      <>
        <p>{LEGAL.entityName} operates the CAS Diesel platform and is the data controller for the personal data described in this policy.</p>
        <p>This policy applies under the Nigeria Data Protection Act 2023 (NDPA) and, to the extent still relevant, the Nigeria Data Protection Regulation 2019 (NDPR). It forms part of our <A href="/terms">Terms and Conditions</A>.</p>
      </>
    )
  },
  {
    id: 'data-we-collect',
    heading: 'Data We Collect',
    body: (
      <Lead
        items={[
          ['Account data', 'Email address and a hashed password.'],
          ['Company data', 'Company name, registration number, business and street address, city, state and contact phone.'],
          ['Driver data', 'Name, licence number and truck plate.'],
          ['Verification documents', 'Corporate registration, NMDPRA licence, driver licence and truck calibration charts.'],
          ['Order data', 'Volumes, prices, delivery receiver name, phone and address, gate coordinates, truck location while a delivery is in transit, delivery verification records and chat messages between parties.'],
          ['Waitlist data', 'Name, WhatsApp number and email.'],
          ['Technical data', 'IP address (used for security and rate limiting) and the session cookie.']
        ]}
      />
    )
  },
  {
    id: 'why-we-process-data',
    heading: 'Why We Process Data and Our Lawful Basis',
    body: (
      <>
        <Lead
          items={[
            ['Performance of a contract', 'We process account, company, order and delivery data to run the marketplace, hold and release escrow and track deliveries.'],
            ['Legal obligation', 'We keep financial and transaction records and carry out counterparty verification to meet tax, accounting and anti-money laundering duties.'],
            ['Legitimate interests', 'We use limited technical data to secure the platform, prevent fraud and resolve disputes, balanced against your rights.'],
            ['Consent', 'We send waitlist updates and price alerts only where you have agreed, and you can withdraw consent at any time.']
          ]}
        />
        <p>We do not sell personal data and we do not use it for behavioural advertising.</p>
      </>
    )
  },
  {
    id: 'who-processes-data-for-us',
    heading: 'Who Processes Data For Us',
    body: (
      <>
        <p>We use the following processors under written terms.</p>
        <Lead
          items={[
            ['Cloudflare', 'DNS, content delivery, the waitlist form proxy and cookie-free web analytics.'],
            ['Render', 'Hosts the application servers.'],
            ['Neon', 'Hosts the production database.'],
            ['Cloudflare R2', 'Stores uploaded verification documents and certificates.'],
            ['Brevo', 'Delivers transactional emails such as verification codes and password resets.']
          ]}
        />
        <p>These processors act only on our instructions and may not use your data for their own purposes. Counterparties to an order see the business details needed to complete that order.</p>
      </>
    )
  },
  {
    id: 'international-transfers',
    heading: 'International Transfers',
    body: (
      <p>Some processors store or handle data outside Nigeria, including in the United States and Europe. Where personal data leaves Nigeria we rely on the safeguards recognised by the NDPA, including contractual protections and the security commitments of each processor, and we transfer only the data needed for the service.</p>
    )
  },
  {
    id: 'how-long-we-keep-data',
    heading: 'How Long We Keep Data',
    body: (
      <Lead
        items={[
          ['Account and company data', 'Kept while your account is active. When you delete your account we anonymise your profile straight away and erase the messages you sent.'],
          ['Verification documents', 'Erased 30 days after account deletion. During those 30 days a returning user can recover them.'],
          ['Financial and transaction records', 'Orders, escrow ledger entries, delivery verifications and audit logs are kept for 7 years to meet tax and regulatory requirements. Delivery contact details and gate coordinates are removed once your account is deleted.'],
          ['Delivery gate coordinates', 'Also cleared when an order is completed or cancelled.'],
          ['One-time email codes', 'Expire within minutes.'],
          ['Waitlist details', 'Kept until you ask us to remove them.']
        ]}
      />
    )
  },
  {
    id: 'your-rights',
    heading: 'Your Rights',
    body: (
      <>
        <p>You have the right to:</p>
        <Bullets
          items={[
            'access the personal data we hold about you;',
            'have it corrected;',
            'have it erased;',
            'restrict or object to its processing;',
            'receive a portable copy; and',
            'withdraw consent at any time.'
          ]}
        />
        <p>You can delete your account yourself in Profile Settings, which is not possible while you have orders in progress or open requests for quotes. For any other request write to our privacy contact under Complaints and Contact below. We respond without undue delay and within one month. Erasure is subject to the retention periods under How Long We Keep Data above.</p>
      </>
    )
  },
  {
    id: 'security-and-breaches',
    heading: 'Security and Breaches',
    body: (
      <>
        <Bullets
          items={[
            'Passwords are stored as one-way hashes.',
            'Traffic is encrypted in transit.',
            'Access to documents uses short-lived signed links.',
            'The session cookie is HttpOnly.'
          ]}
        />
        <p>Where a personal data breach is likely to put your rights at risk we will notify the Nigeria Data Protection Commission within 72 hours of becoming aware and will inform affected users without undue delay.</p>
      </>
    )
  },
  {
    id: 'cookies-and-analytics',
    heading: 'Cookies and Analytics',
    body: (
      <p>The platform sets one HttpOnly session cookie that is strictly necessary to keep you signed in. Cloudflare Web Analytics measures page visits and performance without cookies and without tracking individuals across other sites. We do not use advertising or marketing trackers.</p>
    )
  },
  {
    id: 'children',
    heading: 'Children',
    body: (
      <p>The platform is for businesses and is not directed at anyone under 18. We do not knowingly collect data from children.</p>
    )
  },
  {
    id: 'complaints-and-contact',
    heading: 'Complaints and Contact',
    body: (
      <p>
        Questions, rights requests and complaints can be sent to <A href={`mailto:${privacyContact}`}>{privacyContact}</A>.{' '}
        You also have the right to lodge a complaint with the Nigeria Data Protection Commission (NDPC).
      </p>
    )
  },
  {
    id: 'changes-to-this-policy',
    heading: 'Changes to This Policy',
    body: (
      <p>We will update this policy when our practices change and will show the new effective date at the top of this page. Material changes will also be notified to registered users by email or in the platform.</p>
    )
  }
];

export default function Privacy() {
  usePageTitle(
    'Privacy Policy',
    'How CAS Diesel collects, uses, shares and retains personal data under the Nigeria Data Protection Act 2023, and the rights you hold.'
  );

  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="How we collect, use and protect your personal data."
      updated={`Effective ${LEGAL.lastUpdated}`}
      sections={SECTIONS}
      footer={
        <>
          This policy is part of our <A href="/terms">Terms and Conditions</A>. <A href="/">Back to home</A>
        </>
      }
    />
  );
}
