import { defineFunction } from "@aws-amplify/backend";
import { MODELS } from "../../shared/models";

export const founderCard = defineFunction({
  name: "founder-card",
  entry: "./handler.ts",
  timeoutSeconds: 60,
  memoryMB: 512,
  environment: { MODEL_ID: MODELS.small },
});
