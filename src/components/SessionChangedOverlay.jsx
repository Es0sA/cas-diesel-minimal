import React, { useEffect, useRef } from 'react';
import { ShieldAlert } from 'lucide-react';

// Blocks the whole page until the user reloads. A dismissible notice could be clicked away, and the next action
// (confirming delivery, releasing escrow) would then be made as a different account than the one on screen.
export default function SessionChangedOverlay({ signedOut }) {
  const buttonRef = useRef(null);

  useEffect(() => { buttonRef.current?.focus(); }, []);

  // Keep keyboard focus inside the dialog so nothing behind it can be activated
  const trapTab = (e) => { if (e.key === 'Tab') { e.preventDefault(); buttonRef.current?.focus(); } };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-changed-title"
      aria-describedby="session-changed-text"
      onKeyDown={trapTab}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm px-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl p-6 sm:p-8 text-center">
        <ShieldAlert className="w-10 h-10 text-cas-amberDark mx-auto mb-3" aria-hidden="true" />
        <h2 id="session-changed-title" className="text-xl font-extrabold text-cas-slate leading-tight">
          {signedOut ? 'You were signed out in another tab' : 'Your account changed in another tab'}
        </h2>
        <p id="session-changed-text" className="text-sm text-cas-muted mt-2 mb-6 leading-relaxed">
          {signedOut
            ? 'This page is out of date. Reload to continue.'
            : 'You signed in as a different account in another tab, so this page is showing the wrong account. Reload to continue as the account that is signed in now.'}
        </p>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => window.location.reload()}
          className="w-full py-2.5 bg-cas-slate hover:bg-black text-white text-sm font-bold rounded-xl transition-colors"
        >
          Reload
        </button>
      </div>
    </div>
  );
}
