"use client";

import { useEffect } from "react";

// A redirect sign-in (magic link, email link) returns to the site's root first;
// creating the Gen 3 client here finishes it and opens the page it named
export function AuthCallback() {
  useEffect(() => {
    const q = window.location.search;
    if (!q || !/[?&](code|token|error)=/.test(q)) return;
    import("@/lib/backend/client").then(({ backend }) => backend());
  }, []);
  return null;
}
