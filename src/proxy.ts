import { type NextRequest, NextResponse } from 'next/server';

import { freiburgLight, skyNames } from './app/_river/light';

// The four homepages are built ahead of time. Only the choice needs the request clock.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname !== '/') {
    url.pathname = '/';
    return NextResponse.redirect(url);
  }
  const sky = skyNames[freiburgLight(new Date())];
  if (sky === 'day') return NextResponse.next();
  url.pathname = '/river/' + sky;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ['/', '/river/:sky'] };
