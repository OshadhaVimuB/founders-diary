import { NextResponse, type NextRequest } from "next/server";
import { fetchAuthSession } from "aws-amplify/auth/server";
import { runWithAmplifyServerContext } from "@/lib/amplify/server";
import { safeNext } from "@/lib/amplify/redirect";

const authPages = new Set(["/login", "/signup"]);

// Gates app routes, and sends signed-in visitors past the auth pages
export async function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const signedIn = await runWithAmplifyServerContext({
    nextServerContext: { request, response },
    operation: async (ctx) => {
      try {
        const session = await fetchAuthSession(ctx);
        return session.tokens !== undefined;
      } catch {
        return false;
      }
    },
  });
  const { pathname, searchParams } = request.nextUrl;

  if (authPages.has(pathname)) {
    if (!signedIn) return response;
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
