import { defineFunction } from "@aws-amplify/backend";
import { MODELS } from "../../shared/models";

export const orchestrator = defineFunction({
  name: "orchestrator",
  entry: "./handler.ts",
  // Grouped with data to avoid a circular stack dependency
  resourceGroupName: "data",
  timeoutSeconds: 900,
  memoryMB: 1024,
  environment: {
    SMALL_MODEL: MODELS.small,
    STRONG_MODEL: MODELS.strong,
    MEETINGS_PER_DAY: "15",
  },
});
