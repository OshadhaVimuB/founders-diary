"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Authenticator, useAuthenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import { safeNext } from "@/lib/amplify/redirect";

const formFields = {
  signIn: {
    username: { label: "Email", placeholder: "you@example.com" },
  },
  signUp: {
    email: { label: "Email", placeholder: "you@example.com", order: 1 },
    password: { label: "Password", order: 2 },
    confirm_password: { label: "Confirm password", order: 3 },
  },
};

// Amplify Authenticator styled to the site, redirecting once signed in
export function AuthPanel({ mode }: { mode: "signIn" | "signUp" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { authStatus } = useAuthenticator((c) => [c.authStatus]);
  const next = safeNext(params.get("next"));

  useEffect(() => {
    if (authStatus === "authenticated") router.replace(next);
  }, [authStatus, next, router]);

  return (
    <div className="fd-auth">
      <Authenticator
        initialState={mode}
        loginMechanisms={["email"]}
        formFields={formFields}
      />
    </div>
  );
}
