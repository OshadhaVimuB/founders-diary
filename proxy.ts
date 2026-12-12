import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "@aws-amplifygen3/auth-js/server";
import { safeNext } from "@/lib/auth/redirect";

const authPages = new Set(["/login", "/signup"]);
const backendUrl = process.env.AMPLIFY_BACKEND_URL ?? "";

// Gates app routes, and sends signed-in visitors past the auth pages.
// A cheap cookie check only: pages and routes verify the session themselves
export async function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const signedIn = !!getSessionCookie(request, {
    baseUrl: `${backendUrl}/auth`,
    secureCookies: !backendUrl.startsWith("http://"),
  });
  const { pathname, searchParams } = request.nextUrl;

  if (authPages.has(pathname)) {
    // ?expired: the server refused this cookie, so let the page clear it
    if (!signedIn || searchParams.has("expired")) return response;
    const next = safeNext(searchParams.get("next"));
    return NextResponse.redirect(new URL(next, request.url));
  }

  if (signedIn) return response;
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/board/:path*",
    "/card/:path*",
    "/entries/:path*",
    "/meeting/:path*",
    "/report/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
    "/login",
    "/signup",
  ],
};
