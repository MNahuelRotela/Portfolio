import { NextResponse, type NextRequest } from 'next/server';

const preference = 'nr-language';
const languages = new Set(['es', 'en']);
const crawler = /bot|crawler|spider|slurp|facebookexternalhit|headlesschrome-lighthouse|lighthouse/i;

function preferredLanguage(header: string | null): 'es' | 'en' {
  const first = (header ?? '').split(',').map(part => {
    const [tag, ...params] = part.trim().toLowerCase().split(';');
    const quality = Number(params.find(p => p.trim().startsWith('q='))?.split('=')[1] ?? 1);
    return { tag, quality };
  }).filter(({tag, quality}) => tag && quality > 0).sort((a,b) => b.quality-a.quality)[0];
  // Keep the original Spanish entry if no preference header is available.
  return !first || /^es(?:-|$)/.test(first.tag) ? 'es' : 'en';
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const quest = pathname.endsWith('/quest');
  const explicit = searchParams.get('lang');
  if (explicit && languages.has(explicit) && !crawler.test(request.headers.get('user-agent') ?? '')) {
    const url = request.nextUrl.clone();
    url.pathname = '/' + explicit + (quest ? '/quest' : '');
    url.searchParams.delete('lang');
    const response = NextResponse.redirect(url, 307);
    response.cookies.set(preference, explicit, { path:'/', maxAge:60*60*24*365, sameSite:'lax', secure:url.protocol==='https:', httpOnly:true });
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  if (pathname !== '/' && pathname !== '/quest') return NextResponse.next();
  if (crawler.test(request.headers.get('user-agent') ?? '')) return NextResponse.next();
  const saved = request.cookies.get(preference)?.value;
  const lang = saved && languages.has(saved) ? saved : preferredLanguage(request.headers.get('accept-language'));
  const url = request.nextUrl.clone();
  url.pathname = '/' + lang + (quest ? '/quest' : '');
  const response = NextResponse.redirect(url, 307);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Vary', 'Accept-Language, Cookie');
  return response;
}

export const config = { matcher: ['/', '/quest', '/es', '/en', '/es/quest', '/en/quest'] };
