import { defineFunction } from "@aws-amplify/backend";
import { MODELS } from "../../shared/models";

export const intake = defineFunction({
  name: "intake",
  entry: "./handler.ts",
  timeoutSeconds: 120,
  memoryMB: 1024,
  environment: { MODEL_ID: MODELS.small },
});
