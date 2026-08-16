import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { API_URL } from './constants';

/**
 * Starts an OAuth login redirect. Google/Discord/Steam all block sign-in
 * inside a bare embedded WebView, which is what a plain `window.location.href`
 * navigation would use inside the Capacitor app. On native builds this opens
 * the flow in Capacitor's in-app browser (Custom Tabs / SFSafariViewController)
 * instead, tagged with `mobile=1` so the backend hands control back to the app
 * via the `gamerhub://auth-callback` deep link (see MobileOAuthListener) once
 * sign-in completes, rather than landing on the plain website.
 */
export async function startOAuthLogin(provider: 'google' | 'discord' | 'steam') {
  const path = provider === 'discord' ? '/auth/discord?action=login' : `/auth/${provider}`;
  const native = Capacitor.isNativePlatform();
  const url = native ? `${API_URL}${path}${path.includes('?') ? '&' : '?'}mobile=1` : `${API_URL}${path}`;

  if (native) {
    await Browser.open({ url });
  } else {
    window.location.href = url;
  }
}
