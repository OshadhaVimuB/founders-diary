import { BedrockRuntimeClient } from "@aws-sdk/client-bedrock-runtime";

// Region comes from the Amplify Gen 3 Bedrock integration
export const BEDROCK_REGION =
  process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "us-east-1";

export const bedrock = new BedrockRuntimeClient({ region: BEDROCK_REGION });
