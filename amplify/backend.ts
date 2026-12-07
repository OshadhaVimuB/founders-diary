import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { Stack } from "aws-cdk-lib";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { boardChat } from "./functions/board-chat/resource";
import { founderCard } from "./functions/founder-card/resource";
import { intake } from "./functions/intake/resource";
import { orchestrator } from "./functions/orchestrator/resource";
import { storage } from "./storage/resource";
import { MODELS } from "./shared/models";
import { EMBED_MODEL } from "./shared/embed";

const backend = defineBackend({
  auth,
  data,
  storage,
  boardChat,
  founderCard,
  intake,
  orchestrator,
});

// No guest identities until a feature needs them
backend.auth.resources.cfnResources.cfnIdentityPool.allowUnauthenticatedIdentities = false;

// AI functions may call only the configured Bedrock models
for (const fn of [
  backend.boardChat.resources.lambda,
  backend.founderCard.resources.lambda,
  backend.intake.resources.lambda,
  backend.orchestrator.resources.lambda,
]) {
  const region = Stack.of(fn).region;
  fn.addToRolePolicy(
    new PolicyStatement({
      actions: ["bedrock:InvokeModel"],
      resources: [...Object.values(MODELS), EMBED_MODEL].map(
        (id) => `arn:aws:bedrock:${region}::foundation-model/${id}`,
      ),
    }),
  );
}

// A failed meeting is marked failed; never rerun it on its own
backend.orchestrator.resources.lambda.configureAsyncInvoke({
  retryAttempts: 0,
});
