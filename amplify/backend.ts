import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { Stack } from "aws-cdk-lib";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { founderCard } from "./functions/founder-card/resource";
import { MODELS } from "./shared/models";

const backend = defineBackend({ auth, data, founderCard });

// No guest identities until a feature needs them
backend.auth.resources.cfnResources.cfnIdentityPool.allowUnauthenticatedIdentities = false;

// Founder Card function may call only the configured Bedrock models
const fn = backend.founderCard.resources.lambda;
const region = Stack.of(fn).region;
fn.addToRolePolicy(
  new PolicyStatement({
    actions: ["bedrock:InvokeModel"],
    resources: Object.values(MODELS).map(
      (id) => `arn:aws:bedrock:${region}::foundation-model/${id}`,
    ),
  }),
);
