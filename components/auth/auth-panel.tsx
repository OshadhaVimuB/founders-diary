"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Authenticator, useAuthenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import { I18n } from "aws-amplify/utils";
import { Loader2 } from "lucide-react";
import { safeNext } from "@/lib/amplify/redirect";

type Mode = "signIn" | "signUp";

// Match the site's "Log in" wording and sentence case
I18n.putVocabulariesForLanguage("en", {
  "Sign in": "Log in",
  "Signing in": "Logging in",
  "Back to Sign In": "Back to log in",
  "Create Account": "Create account",
  "Creating Account": "Creating account",
  "Resend Code": "Resend code",
});

const formFields = {
  signIn: {
    username: {
      label: "Email",
      placeholder: "you@example.com",
    },
    password: { label: "Password", placeholder: "Your password" },
  },
  signUp: {
    email: {
      label: "Email",
      placeholder: "you@example.com",
      order: 1,
    },
    password: {
      label: "Password",
      placeholder: "Create a password",
      order: 2,
    },
    confirm_password: {
      label: "Confirm password",
      placeholder: "Repeat your password",
      order: 3,
    },
  },
  confirmSignUp: {
    confirmation_code: {
      label: "Verification code",
      placeholder: "6-digit code",
      autoComplete: "one-time-code",
    },
  },
  forgotPassword: {
    username: { label: "Email", placeholder: "you@example.com" },
  },
  confirmResetPassword: {
    confirmation_code: {
      label: "Verification code",
      placeholder: "6-digit code",
      autoComplete: "one-time-code",
    },
    password: { label: "New password", placeholder: "Create a password" },
    confirm_password: {
      label: "Confirm password",
      placeholder: "Repeat your password",
    },
  },
};

// Our own heading replaces Amplify's per-step headers
const components = {
  ConfirmSignUp: { Header: () => null },
  ForgotPassword: { Header: () => null },
  ConfirmResetPassword: { Header: () => null },
};

function heading(route: string, mode: Mode, destination?: string) {
  const to = destination
    ? `We sent a code to ${destination}.`
    : "We sent you a code.";
  switch (route) {
    case "signUp":
      return {
        title: "Get your board",
        text: "Free during beta. Seven seats, ready when you are.",
      };
    case "confirmSignUp":
      return { title: "Check your email", text: `${to} It can take a minute.` };
    case "forgotPassword":
      return {
        title: "Reset your password",
        text: "Enter your email and we will send you a code.",
      };
    case "confirmResetPassword":
      return { title: "Choose a new password", text: to };
    case "signIn":
      return {
        title: "Welcome back",
        text: "Your board remembers where you left off.",
      };
    default:
      return heading(mode, mode);
  }
}

// Amplify Authenticator styled to the site, redirecting once signed in
export function AuthPanel({ mode }: Readonly<{ mode: Mode }>) {
  const router = useRouter();
  const params = useSearchParams();
  const { authStatus, route, codeDeliveryDetails, initializeMachine } =
    useAuthenticator((c) => [c.authStatus, c.route, c.codeDeliveryDetails]);
  // New accounts go straight to onboarding unless a page asked for them
  const next = safeNext(
    params.get("next"),
    mode === "signUp" ? "/onboarding" : "/dashboard",
  );
  const done = authStatus === "authenticated";

  // Re-init Amplify's machine when Next shows this kept-alive page again
  const hidden = useRef(false);
  useEffect(() => {
    return () => {
      hidden.current = true;
    };
  }, []);
  useEffect(() => {
    if (!hidden.current || route !== "setup") return;
    initializeMachine({
      initialState: mode,
      loginMechanisms: ["email"],
      formFields,
    });
  }, [route, mode, initializeMachine]);

  useEffect(() => {
    if (done) router.replace(next);
  }, [done, next, router]);

  const c = heading(route, mode, codeDeliveryDetails?.Destination);
  const other = mode === "signIn" ? "/signup" : "/login";
  const otherHref = params.get("next")
    ? `${other}?next=${encodeURIComponent(next)}`
    : other;
  // Only offer the other page from the first step of a flow
  const showSwitch =
    !done && (route === mode || route === "idle" || route === "setup");

  return (
    <>
      <div className="text-center sm:mt-5" aria-live="polite">
        <h1 className="text-[34px] leading-none tracking-[-0.05em] text-ink sm:text-[40px]">
          {done ? "Signing you in" : c.title}
        </h1>
        <p className="mt-3 text-[16px] text-ink-soft">
          {done ? "Taking you to your board." : c.text}
        </p>
      </div>
      <div className="mt-7 rounded-[24px] border border-border bg-white p-2 shadow-card">
        {done ? (
          <div className="grid h-40 place-items-center text-ink-soft">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="sr-only">Loading</span>
          </div>
        ) : (
          <div className="fd-auth">
            <Authenticator
              initialState={mode}
              loginMechanisms={["email"]}
              formFields={formFields}
              components={components}
            />
          </div>
        )}
      </div>
      {showSwitch && (
        <p className="mt-5 text-center text-[14px] text-ink-soft">
          {mode === "signIn" ? "New here?" : "Already have an account?"}{" "}
          <Link
            href={otherHref}
            className="font-medium text-ink underline underline-offset-2 hover:text-founder"
          >
            {mode === "signIn" ? "Create an account" : "Log in"}
          </Link>
        </p>
      )}
    </>
  );
}
