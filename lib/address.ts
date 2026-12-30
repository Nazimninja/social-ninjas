/* The one official address of a page: no www, no ?tracking, and with the slash at the end, because Cloudflare serves it there.
   scripts/prerender.js and functions/_middleware.js write the same form. */
export const SITE = 'https://socialninjas.in';
export const officialUrl = (path: string) => {
  const clean = path.replace(/\/+$/, '');
  // fit.socialninjas.in shows the same app and keeps its own address
  if (typeof window !== 'undefined' && location.hostname === 'fit.socialninjas.in') return `https://fit.socialninjas.in${clean}/`;
  return clean ? `${SITE}${clean}/` : `${SITE}/`;
};
