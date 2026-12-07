import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { Stack } from "aws-cdk-lib";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { founderCard } from "./functions/founder-card/resource";
import { intake } from "./functions/intake/resource";
import { storage } from "./storage/resource";
import { MODELS } from "./shared/models";

const backend = defineBackend({ auth, data, storage, founderCard, intake });

// No guest identities until a feature needs them
backend.auth.resources.cfnResources.cfnIdentityPool.allowUnauthenticatedIdentities = false;

// AI functions may call only the configured Bedrock models
for (const fn of [
  backend.founderCard.resources.lambda,
  backend.intake.resources.lambda,
]) {
  const region = Stack.of(fn).region;
  fn.addToRolePolicy(
    new PolicyStatement({
      actions: ["bedrock:InvokeModel"],
      resources: Object.values(MODELS).map(
        (id) => `arn:aws:bedrock:${region}::foundation-model/${id}`,
      ),
    }),
  );
}
