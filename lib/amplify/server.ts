import { createServerRunner } from "@aws-amplify/adapter-nextjs";
import { generateServerClientUsingCookies } from "@aws-amplify/adapter-nextjs/data";
import { cookies } from "next/headers";
import outputs from "@/amplify_outputs.json";
import type { Schema } from "@/amplify/data/resource";

// Runs Amplify calls on the server with the request's auth cookies
export const { runWithAmplifyServerContext } = createServerRunner({
  config: outputs,
});

// Data client for server components, acting as the signed-in user
export const cookieClient = generateServerClientUsingCookies<Schema>({
  config: outputs,
  cookies,
});
