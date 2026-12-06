import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource";

const backend = defineBackend({ auth });

// No guest identities until a feature needs them
backend.auth.resources.cfnResources.cfnIdentityPool.allowUnauthenticatedIdentities = false;
