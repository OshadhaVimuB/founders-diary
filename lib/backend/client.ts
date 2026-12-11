import { createClient } from "@aws-amplifygen3/backend-client-js";
import type { Database } from "@/lib/db/types";

type Backend = ReturnType<typeof createClient<Database>>;
let client: Backend | undefined;

// Browser client for the Gen 3 backend: sign-in and the Data API, created on first use
export function backend(): Backend {
  client ??= createClient<Database>(
    process.env.AMPLIFY_BACKEND_URL!,
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    // A cookie on the app's own host, so server routes see the session
    { auth: { sessionStore: "cookie" } },
  );
  return client;
}

// A list result is never null once there is no error
export type Checked<T> = T extends unknown[] | null ? NonNullable<T> : T;

// Throws on a Data API error, returns the data otherwise
export function check<T>(res: {
  data: T;
  error: { message: string; code?: string } | null;
}): Checked<T> {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? (Array.isArray(res.data) ? [] : res.data)) as Checked<T>;
}

// JSON call to one of the app's own server routes
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}
