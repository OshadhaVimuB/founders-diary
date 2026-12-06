import { createServerRunner } from "@aws-amplify/adapter-nextjs";
import outputs from "@/amplify_outputs.json";

// Runs Amplify calls on the server with the request's auth cookies
export const { runWithAmplifyServerContext } = createServerRunner({
  config: outputs,
});
