// Keeps browser tabs honest about who is signed in.
//
// The session is ONE cookie shared by every tab of this site. If tab 2 signs in as another account, or signs out,
// tab 1 keeps showing the old account while its next click is made as the new one. This module lets a tab notice that.
//
// It never trusts the broadcast message itself. A message (or the tab regaining focus) only triggers a fresh
// /auth/me call, and the answer from the server is compared with the account the tab is showing.

const CHANNEL = 'cas-session';

let channel = null;
const getChannel = () => {
  if (channel) return channel;
  if (typeof BroadcastChannel === 'undefined') return null;
  try { channel = new BroadcastChannel(CHANNEL); } catch { channel = null; }
  return channel;
};

// Tell the other tabs the session changed (sign-in, sign-out, account deleted).
export function announceSessionChange() {
  try { getChannel()?.postMessage({ type: 'session-changed', at: Date.now() }); } catch { /* tab is closing */ }
}

// Calls onCheck() whenever another tab says the session changed, and whenever this tab becomes visible again.
// Returns a function that stops listening.
export function watchSession(onCheck) {
  const ch = getChannel();
  const onMessage = (e) => { if (e?.data?.type === 'session-changed') onCheck(); };
  const onVisible = () => { if (document.visibilityState === 'visible') onCheck(); };
  ch?.addEventListener('message', onMessage);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onCheck);
  return () => {
    ch?.removeEventListener('message', onMessage);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onCheck);
  };
}

// What the tab is showing versus what the cookie says now. Both are user ids, or null when signed out.
export function sessionMismatch(shownUserId, cookieUserId) {
  return (shownUserId || null) !== (cookieUserId || null);
}
