"use client";

import { useEffect, useState } from "react";

/** Matches a media query on the client. Always false on the server and first render. */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatches(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

/** Phones: below the Tailwind `sm` breakpoint (640px). */
export const useIsPhone = () => useMediaQuery("(max-width: 639px)");
