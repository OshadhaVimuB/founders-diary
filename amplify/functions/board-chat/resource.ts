import { defineFunction } from "@aws-amplify/backend";
import { MODELS } from "../../shared/models";

export const boardChat = defineFunction({
  name: "board-chat",
  entry: "./handler.ts",
  // Grouped with data to avoid a circular stack dependency
  resourceGroupName: "data",
  timeoutSeconds: 60,
  memoryMB: 512,
  environment: { MODEL_ID: MODELS.small },
});
