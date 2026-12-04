import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isTransientAuthError } from "@/lib/auth-errors";

/** Routes that require a signed-in user. */
const PROTECTED = ["/dashboard", "/library", "/account"];

/**
 * Refreshes the Supabase session cookie on every app request and guards the
 * protected areas. Page/route code re-verifies the user server-side; this is
 * a fast first gate, not the only check.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isProtected = PROTECTED.some((p) => request.nextUrl.pathname === p || request.nextUrl.pathname.startsWith(`${p}/`));

  if (!url || !key) {
    // Accounts are not configured: protected areas explain that on /login.
    if (isProtected) return NextResponse.redirect(new URL("/login", request.url));
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Only a definitive "no valid session" answer may sign the visitor out of
  // a protected page. A transient network failure reaching Supabase must not
  // look like a logout: pages re-verify the user and show a retry screen.
  const definitelySignedOut = !user && !isTransientAuthError(error);

  if (isProtected && definitelySignedOut) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  // Skip static assets, images, metadata files and public APIs that need no session.
  matcher: [
    "/((?!_next/static|_next/image|brand/|favicon|icon.png|apple-icon.png|opengraph-image|robots.txt|sitemap.xml|api/contact).*)",
  ],
};
