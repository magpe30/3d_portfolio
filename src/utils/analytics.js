import { pages } from '../constants/seo';

export function filterPageview(event) {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return null;
  const url = new URL(event.url);
  const path = url.pathname.replace(/\/$/, '') || '/';
  if (!Object.hasOwn(pages, path)) return null;
  // Collect only known public pages, without query values or section fragments.
  return { ...event, url: `${url.origin}${path}` };
}
