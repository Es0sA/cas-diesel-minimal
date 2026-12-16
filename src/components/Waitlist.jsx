import React, { useState } from 'react';
import { ArrowRight, AlertCircle, Check } from 'lucide-react';
import { WAITLIST } from '../config';
import { scrollBehavior } from '../lib/motion';
import { usePageTitle } from '../lib/usePageTitle';
import { Link } from 'react-router-dom';
import '../waitlist.css';

const VOLUME_TIERS = [
  'Under 10,000 Litres',
  '10,000 to 50,000 Litres',
  '50,000 to 200,000 Litres',
  '200,000 Litres or more'
];

const STATES = [
  'Lagos',
  'Abuja (FCT)',
  'Rivers (Port Harcourt)',
  'Ogun',
  'Kano',
  'Delta (Warri / Asaba)',
  'Oyo (Ibadan)',
  'Kaduna',
  'Edo (Benin)',
  'Anambra (Onitsha)',
  'Other State'
];

const DEPOTS = [
  'Apapa Depots (Lagos)',
  'Ibafon / Tin Can Depots (Lagos)',
  'Port Harcourt Depots (Rivers)',
  'Warri Depots (Delta)',
  'Calabar Depots (Cross River)',
  'Oghara Depots (Delta)',
  'Multiple Depots / Nationwide'
];

const REFERRAL_SOURCES = [
  'Industry Referral or Word of Mouth',
  'WhatsApp Group or Message',
  'LinkedIn',
  'Direct Contact with CAS Team',
  'Search Engine',
  'Other'
];

export default function Waitlist({ onOpenLegalModal }) {
  usePageTitle('Join The Priority Waitlist', 'Join the CAS Diesel priority waitlist for escrow-protected wholesale diesel. Corporate buyers and vendors get early access before public launch.');
  const [role, setRole] = useState('BUYER'); // BUYER or VENDOR
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [volume, setVolume] = useState('');
  const [referral, setReferral] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeyPot, setHoneyPot] = useState('');
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [refCode, setRefCode] = useState('');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const RESUBMIT_COOLDOWN_MS = 60 * 1000;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Honeypot trap check
    if (honeyPot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    if (!fullName.trim() || !whatsapp.trim() || !email.trim()) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setErrorMsg('Please enter a valid WhatsApp phone number.');
      return;
    }

    if (!consent) {
      setErrorMsg('Please check the consent box to receive access updates.');
      return;
    }

    // Cooldown guard: block rapid repeat submissions from this browser
    try {
      const lastSubmitAt = Number(localStorage.getItem(WAITLIST.lastSubmitKey) || 0);
      if (Date.now() - lastSubmitAt < RESUBMIT_COOLDOWN_MS) {
        setErrorMsg('You already submitted recently. Please wait a moment before trying again.');
        return;
      }
    } catch (storageErr) {
      console.warn('Cooldown check failed:', storageErr);
    }

    setSubmitting(true);

    const generatedRef = `CAS-WL-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      refCode: generatedRef,
      timestamp: new Date().toISOString(),
      role: role === 'BUYER' ? 'Corporate Buyer' : 'Vendor',
      name: fullName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      company: company.trim(),
      location: location || (role === 'BUYER' ? 'Not specified' : 'All depots'),
      volume: volume || 'Not specified',
      referral: referral || 'Direct',
      submittedAt: new Date().toLocaleString()
    };

    try {
      // 1. Always save locally as immediate safety backup
      try {
        const stored = JSON.parse(localStorage.getItem(WAITLIST.storageKey) || '[]');
        stored.push(payload);
        localStorage.setItem(WAITLIST.storageKey, JSON.stringify(stored));
        localStorage.setItem(WAITLIST.lastSubmitKey, String(Date.now()));
      } catch (storageErr) {
        console.warn('LocalStorage backup failed:', storageErr);
      }

      // 2. Post to the Worker proxy, which validates, rate limits and forwards to the sheet
      if (WAITLIST.apiUrl && WAITLIST.apiUrl.trim() !== '') {
        let res = null;
        let netErr = null;
        try {
          res = await fetch(WAITLIST.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        } catch (webhookErr) {
          netErr = webhookErr;
        }

        const rejection = res && {
          409: 'This email is already on the waitlist. We will be in touch soon.',
          429: 'Too many attempts. Please try again in a little while.',
          422: 'Some details look invalid. Please check your name, email and WhatsApp number.',
          403: 'This form cannot be submitted from here. Please use casdiesel.com.'
        }[res.status];

        if (rejection) {
          // The server refused this entry, so drop the local backup and tell the user.
          try {
            const stored = JSON.parse(localStorage.getItem(WAITLIST.storageKey) || '[]');
            localStorage.setItem(WAITLIST.storageKey, JSON.stringify(stored.filter((e) => e.refCode !== generatedRef)));
            if (res.status !== 429) localStorage.removeItem(WAITLIST.lastSubmitKey);
          } catch (storageErr) {
            console.warn('LocalStorage cleanup failed:', storageErr);
          }
          setErrorMsg(rejection);
          return;
        }

        if (netErr || !res.ok) {
          // Keep a visible record instead of losing it silently.
          console.error('Waitlist submit failed:', netErr || res.status);
          try {
            const failed = JSON.parse(localStorage.getItem(WAITLIST.failedKey) || '[]');
            failed.push({ ...payload, failedReason: String(netErr || res.status) });
            localStorage.setItem(WAITLIST.failedKey, JSON.stringify(failed));
          } catch (storageErr) {
            console.warn('Failed-submission backup failed:', storageErr);
          }
        }
      }

      setRefCode(generatedRef);
      setSubmitted(true);
      setTimeout(() => {
        const formEl = document.getElementById('waitlist-form');
        if (formEl) formEl.scrollIntoView({ behavior: scrollBehavior() });
      }, 50);
    } catch (err) {
      console.error('Waitlist submission error:', err);
      // Still acknowledge submission since backup is cached
      setRefCode(generatedRef);
      setSubmitted(true);
      setTimeout(() => {
        const formEl = document.getElementById('waitlist-form');
        if (formEl) formEl.scrollIntoView({ behavior: scrollBehavior() });
      }, 50);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setFullName('');
    setWhatsapp('');
    setEmail('');
    setCompany('');
    setLocation('');
    setVolume('');
    setReferral('');
    setConsent(false);
    setRefCode('');
    setShowMoreDetails(false);
  };

  const isBuyer = role === 'BUYER';
  const ticketNo = refCode || 'CAS-WL-0000';

  return (
    <div className="wl">
      <header className="wl-bar">
        <div className="wl-bar-inner">
          <a href="/" className="wl-mark" aria-label="CAS Diesel home">
            <span className="wl-mark-box">CAS</span>
            <span className="wl-mark-word">Diesel</span>
          </a>
          <span className="wl-bar-note">Wholesale AGO, Nigeria</span>
          <Link to="/login" className="wl-bar-signin">Sign in</Link>
        </div>
      </header>

      <main>
        <section className="wl-first" aria-labelledby="wl-h1">
          <div className="wl-first-grid">
            <div className="min-w-0">
              <div className="wl-pitch-top">
                <p className="wl-status"><i aria-hidden="true" />Pre-launch. Early access open.</p>
                <h1 id="wl-h1" className="wl-h1">
                  Pay when the <em>diesel</em> arrives.
                </h1>
                <p className="wl-lede">
                  Your money sits in escrow until the tanker reaches <strong>your gate</strong>. Not before. Licensed depot vendors, one ticket per load.
                </p>
                <a href="#waitlist-form" className="wl-jump">Get your ticket <ArrowRight aria-hidden="true" /></a>
              </div>

              <ol className="wl-stages" aria-label="How a load is paid">
                <li className="wl-stage">
                  <span className="wl-stage-n" aria-hidden="true">1</span>
                  <div>
                    <h2 className="wl-stage-t">Fund the escrow</h2>
                    <p className="wl-stage-d">Pick a depot and a price. The vendor sees <b>funds are locked</b> before a truck loads.</p>
                  </div>
                </li>
                <li className="wl-stage">
                  <span className="wl-stage-n" aria-hidden="true">2</span>
                  <div>
                    <h2 className="wl-stage-t">Tanker rolls</h2>
                    <p className="wl-stage-d">A verified driver, a loading ticket and a waybill, <b>tracked to your gate</b>.</p>
                  </div>
                </li>
                <li className="wl-stage wl-stage-go">
                  <span className="wl-stage-n" aria-hidden="true">3</span>
                  <div>
                    <h2 className="wl-stage-t">Gate confirms, vendor is paid</h2>
                    <p className="wl-stage-d">Within <b>100 metres</b> of your gate and quantity checked, payment releases.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div id="waitlist-form" className="wl-ticket-wrap scroll-mt-20">
              <div className="wl-ticket">
                <div className="wl-t-head">
                  <div>
                    <p className="wl-t-kicker">Priority access ticket</p>
                    <h2 className="wl-t-title">{submitted ? 'Ticket issued' : 'Get your ticket'}</h2>
                  </div>
                  <div className="wl-t-no" aria-hidden="true">
                    <span>No.</span>
                    {ticketNo}
                  </div>
                </div>
                <hr className="wl-perf" />

                {submitted ? (
                  <div className="wl-issued" role="status">
                    <div className="wl-stamp-row">
                      <div className="wl-stamp">
                        Reserved
                        <small>Priority queue</small>
                      </div>
                    </div>
                    <p className="wl-ref-l">Your reference</p>
                    <p className="wl-ref">{refCode}</p>
                    <ul className="wl-next">
                      <li><Check aria-hidden="true" /><span>Your WhatsApp number is in the priority queue.</span></li>
                      <li><Check aria-hidden="true" /><span>You will see ex-depot prices before public launch.</span></li>
                      <li><Check aria-hidden="true" /><span>Launch date and log-in details go to your email.</span></li>
                    </ul>
                    <button type="button" onClick={resetForm} className="wl-more wl-again">
                      Issue another ticket
                    </button>
                  </div>
                ) : (
                  <div className="wl-t-body">
                    <div className="wl-role" role="group" aria-label="I am a">
                      <button type="button" aria-pressed={isBuyer} onClick={() => setRole('BUYER')}>Buyer</button>
                      <button type="button" aria-pressed={!isBuyer} onClick={() => setRole('VENDOR')}>Vendor</button>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>
                      <div style={{ position: 'absolute', left: '-9999px', top: 'auto', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true">
                        <label htmlFor="website_trap">Leave this blank</label>
                        <input
                          type="text"
                          id="website_trap"
                          name="website_trap"
                          value={honeyPot}
                          onChange={(e) => setHoneyPot(e.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </div>

                      <label className="wl-field" htmlFor="wl-fullName">
                        <span className="wl-label">Full name</span>
                        <input
                          id="wl-fullName"
                          type="text"
                          required
                          autoComplete="name"
                          placeholder="Aliko Mohammed"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="wl-input"
                        />
                      </label>

                      <label className="wl-field" htmlFor="wl-whatsapp">
                        <span className="wl-label">WhatsApp number <small>we reply here first</small></span>
                        <input
                          id="wl-whatsapp"
                          type="tel"
                          required
                          autoComplete="tel"
                          inputMode="tel"
                          placeholder="0803 123 4567"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          className="wl-input"
                        />
                      </label>

                      <label className="wl-field" htmlFor="wl-email">
                        <span className="wl-label">Email</span>
                        <input
                          id="wl-email"
                          type="email"
                          required
                          autoComplete="email"
                          placeholder="name@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value.toLowerCase())}
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          className="wl-input"
                        />
                      </label>

                      {!showMoreDetails ? (
                        <button type="button" onClick={() => setShowMoreDetails(true)} className="wl-more">
                          + Add company and volume (optional)
                        </button>
                      ) : (
                        <>
                          <label className="wl-field" htmlFor="wl-company">
                            <span className="wl-label">Company <small>optional</small></span>
                            <input
                              id="wl-company"
                              type="text"
                              autoComplete="organization"
                              placeholder={isBuyer ? 'Pinnacle Mills Ltd' : 'Sahara Downstream Ltd'}
                              value={company}
                              onChange={(e) => setCompany(e.target.value)}
                              className="wl-input"
                            />
                          </label>

                          <div className="wl-grid2">
                            <label className="wl-field" htmlFor="wl-location">
                              <span className="wl-label">{isBuyer ? 'Delivery state' : 'Supply depot'}</span>
                              <select id="wl-location" value={location} onChange={(e) => setLocation(e.target.value)} className="wl-input">
                                <option value="">Select</option>
                                {(isBuyer ? STATES : DEPOTS).map((item) => (
                                  <option key={item} value={item}>{item}</option>
                                ))}
                              </select>
                            </label>

                            <label className="wl-field" htmlFor="wl-volume">
                              <span className="wl-label">{isBuyer ? 'Litres a month' : 'Supply capacity'}</span>
                              <select id="wl-volume" value={volume} onChange={(e) => setVolume(e.target.value)} className="wl-input">
                                <option value="">Select</option>
                                {VOLUME_TIERS.map((tier) => (
                                  <option key={tier} value={tier}>{tier}</option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <label className="wl-field" htmlFor="wl-referral">
                            <span className="wl-label">How did you hear of us? <small>optional</small></span>
                            <select id="wl-referral" value={referral} onChange={(e) => setReferral(e.target.value)} className="wl-input">
                              <option value="">Select</option>
                              {REFERRAL_SOURCES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                        </>
                      )}

                      {errorMsg && (
                        <div className="wl-err" role="alert">
                          <AlertCircle aria-hidden="true" />
                          <span>{errorMsg}</span>
                        </div>
                      )}

                      <label className="wl-consent">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                        <span className="wl-box" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        </span>
                        <span className="wl-consent-t">Send me access updates, depot price alerts and onboarding messages.</span>
                      </label>
                      <p className="wl-fine">
                        By joining you accept our <Link to="/privacy">Privacy Policy</Link>.
                      </p>

                      <button type="submit" disabled={submitting} className="wl-submit">
                        {submitting ? (
                          <span>Printing your ticket...</span>
                        ) : (
                          <>
                            <span>{isBuyer ? 'Issue my ticket' : 'Issue my vendor ticket'}</span>
                            <ArrowRight aria-hidden="true" />
                          </>
                        )}
                      </button>
                      <p className="wl-assure">No payment. No obligation. Used only to schedule your onboarding.</p>
                    </form>
                  </div>
                )}

                <div className="wl-stub" aria-hidden="true">
                  <div className="wl-stub-cells">
                    <div><span>Product</span>AGO</div>
                    <div><span>Release</span>At gate</div>
                    <div><span>Status</span>{submitted ? 'Issued' : 'Open'}</div>
                  </div>
                  <div className="wl-bars" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="wl-sec wl-sec-gate" aria-labelledby="wl-gate-h">
          <div className="wl-sec-in">
            <h2 id="wl-gate-h">The gate is the <em>trigger.</em></h2>
            <p className="wl-sec-p">
              During sign-up you map the exact discharge gate of your site. Escrow releases only when the tanker's GPS enters 100 metres of that point and quantity is confirmed.
            </p>
            <div className="wl-gate">
              <svg viewBox="0 0 640 300" role="img" aria-label="A tanker approaching a mapped gate with a 100 metre release radius">
                <defs>
                  <pattern id="wl-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#1f3a32" strokeWidth="2" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="640" height="300" fill="#0d1d18" stroke="#1f3a32" />
                <rect x="440" y="40" width="170" height="220" fill="url(#wl-hatch)" stroke="#2c5144" strokeWidth="2" />
                <text x="525" y="150" textAnchor="middle" fill="#9fb3aa" fontFamily="JetBrains Mono, monospace" fontSize="12" letterSpacing="2">BUYER SITE</text>
                <path d="M0 150 H440" stroke="#2c5144" strokeWidth="46" />
                <path d="M0 150 H440" stroke="#f2a900" strokeWidth="2" strokeDasharray="14 12" opacity=".7" />
                <circle cx="440" cy="150" r="118" fill="rgba(79,192,137,.07)" stroke="#4fc089" strokeWidth="2" strokeDasharray="6 7" />
                <g transform="translate(150 134)">
                  <rect width="92" height="32" rx="4" fill="#efe9d6" />
                  <rect x="64" y="6" width="22" height="20" rx="2" fill="#14231d" />
                  <circle cx="18" cy="34" r="7" fill="#14231d" stroke="#efe9d6" strokeWidth="2" />
                  <circle cx="52" cy="34" r="7" fill="#14231d" stroke="#efe9d6" strokeWidth="2" />
                  <circle cx="78" cy="34" r="7" fill="#14231d" stroke="#efe9d6" strokeWidth="2" />
                </g>
                <rect x="432" y="128" width="16" height="44" fill="#f2a900" />
                <text x="440" y="116" textAnchor="middle" fill="#f2a900" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="2">GATE</text>
                <line x1="322" y1="268" x2="440" y2="268" stroke="#4fc089" strokeWidth="2" />
                <line x1="322" y1="260" x2="322" y2="276" stroke="#4fc089" strokeWidth="2" />
                <line x1="440" y1="260" x2="440" y2="276" stroke="#4fc089" strokeWidth="2" />
                <text x="381" y="290" textAnchor="middle" fill="#4fc089" fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="2">100 M</text>
              </svg>
              <dl className="wl-gate-facts">
                <div><dt>Held</dt><dd>Funds stay in escrow from the moment you fund the order.</dd></div>
                <div><dt>Trigger</dt><dd>Tanker GPS inside 100 metres of your mapped gate.</dd></div>
                <div><dt>Released</dt><dd>You confirm quantity and quality, then the vendor is paid.</dd></div>
              </dl>
            </div>
          </div>
        </section>

        <section className="wl-sec wl-sec-depots" aria-labelledby="wl-depots-h">
          <div className="wl-sec-in">
            <div>
              <h2 id="wl-depots-h">Six depots. <em>One ticket.</em></h2>
              <p className="wl-sec-p">Loading points covered at launch. Prices are posted by CAS and matched to every order.</p>
            </div>
            <ul className="wl-depots">
              {[
                ['Apapa', 'Lagos'],
                ['Ibafon / Tin Can', 'Lagos'],
                ['Port Harcourt', 'Rivers'],
                ['Warri', 'Delta'],
                ['Oghara', 'Delta'],
                ['Calabar', 'Cross River']
              ].map(([name, state], i) => (
                <li key={name}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="name">{name}</span>
                  <span className="st">{state}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wl-sec wl-sec-roles" aria-labelledby="wl-roles-h">
          <div className="wl-sec-in">
            <h2 id="wl-roles-h">Two sides. <em>Same ticket.</em></h2>
            <div className="wl-roles">
              <div className="wl-roleCard">
                <h3>Buyers</h3>
                <ul>
                  <li><b>Real ex-depot prices</b> with no broker layer.</li>
                  <li><b>Payment waits</b> until delivery is verified at your gate.</li>
                  <li><b>Gate navigation</b> so tankers never get lost.</li>
                </ul>
              </div>
              <div className="wl-roleCard">
                <h3>Vendors</h3>
                <ul>
                  <li><b>Funds locked</b> before the truck leaves the depot.</li>
                  <li><b>Verified corporate buyers</b> across states.</li>
                  <li><b>Waybills and certificates</b> generated, payout on confirmation.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="wl-foot">
        <div className="wl-foot-in">
          <p>
            CAS Diesel Logistics Ltd, Lagos, Nigeria. Escrow secures your funds and verifies delivery. It does not guarantee transit speed; arrival times depend on depot queues and road conditions.
            {' '}<a href="mailto:info@casdiesel.com">info@casdiesel.com</a>
          </p>
          <nav aria-label="Legal">
            <a href="/about">About</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
