import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";

// Browser data client, created once at module scope
export const client = generateClient<Schema>();

export type FounderProfile = Schema["FounderProfile"]["type"];
export type FounderCard = Schema["FounderCard"]["type"];
export type FounderCardDraft = Schema["FounderCardDraft"]["type"];
