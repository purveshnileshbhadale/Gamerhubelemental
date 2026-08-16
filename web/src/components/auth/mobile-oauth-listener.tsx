'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

/**
 * Google/Discord/Steam login is opened in an in-app browser tab on native
 * builds (see handleSocialLogin) because OAuth providers block sign-in
 * inside a plain embedded WebView. The provider hands control back to the
 * app via the `gamerhub://auth-callback` deep link registered in
 * AndroidManifest.xml; this listener catches that link, exchanges the
 * tokens it carries for a session, and closes the browser tab.
 */
export function MobileOAuthListener() {
  const router = useRouter();
  const { login } = useAuthStore();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const sub = CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
      if (!url.includes('auth-callback')) return;
      try {
        const hashIndex = url.indexOf('#');
        const errorIndex = url.indexOf('?error=');
        if (errorIndex !== -1) {
          toast.error(decodeURIComponent(url.slice(errorIndex + 7)));
          await Browser.close().catch(() => {});
          return;
        }
        if (hashIndex === -1) return;
        const hashParams = new URLSearchParams(url.slice(hashIndex + 1));
        const accessToken = hashParams.get('accessToken');
        const refreshToken = hashParams.get('refreshToken');
        if (!accessToken || !refreshToken) return;

        const { data } = await api.get('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
        login(data.data, accessToken, refreshToken);
        await Browser.close().catch(() => {});
        router.push('/feed');
      } catch {
        toast.error('Sign-in failed. Please try again.');
        await Browser.close().catch(() => {});
      }
    });

    return () => { sub.then((s) => s.remove()); };
  }, [router, login]);

  return null;
}
