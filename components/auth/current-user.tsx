"use client";

import { useAuthenticator } from "@aws-amplify/ui-react";

// Shows the signed-in email once the session has loaded
export function CurrentUserEmail() {
  const { user } = useAuthenticator((c) => [c.user]);
  return <>{user?.signInDetails?.loginId ?? "your account"}</>;
}
