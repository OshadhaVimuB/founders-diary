import "server-only";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { cookies, headers } from "next/headers";
import type { Database } from "@/lib/db/types";

const url = () => process.env.AMPLIFY_BACKEND_URL!;
const key = () => process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!;

export type Db = ReturnType<typeof createClient<Database>>;
export type User = { id: string; email?: string | null; name?: string | null };

// The request's signed-in user and a Data API client acting as them (RLS applies)
export async function currentUser(): Promise<{ user: User; db: Db } | null> {
  const auth = createServerAuth({
    baseUrl: `${url()}/auth`,
    publishableKey: key(),
    cookies: await cookies(),
    headers: await headers(),
    // Local dev serves the app over plain http
    secureCookies: !url().startsWith("http://"),
  });
  const { data } = await auth.getSession();
  const session = data.session;
  if (!session?.access_token || !session.user) return null;
  const token = session.access_token;
  const db = createClient<Database>(url(), key(), {
    webTokenProvider: async () => token,
  });
  return { user: session.user as User, db };
}

let admin: Db | undefined;

// service_role client (bypasses RLS): only for jobs that act for a known owner
export function adminDb(): Db {
  admin ??= createClient<Database>(url(), {
    awsCredentialsProvider: fromNodeProviderChain(),
  });
  return admin;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// Route helper: signed-in user or a 401
export async function requireUser() {
  const me = await currentUser();
  if (!me) throw new HttpError(401, "Sign in to continue.");
  return me;
}

// Wraps a route handler so thrown errors become JSON responses
export function route<A extends unknown[]>(
  fn: (...args: A) => Promise<Response>,
) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      const message =
        e instanceof HttpError ? e.message : "Something went wrong. Try again.";
      return Response.json({ error: message }, { status });
    }
  };
}
