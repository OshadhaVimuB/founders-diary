import { defineStorage } from "@aws-amplify/backend";

// Original proposal files; each founder can only touch their own folder
export const storage = defineStorage({
  name: "proposals",
  access: (allow) => ({
    "proposals/{entity_id}/*": [
      allow.entity("identity").to(["read", "write", "delete"]),
    ],
  }),
});
