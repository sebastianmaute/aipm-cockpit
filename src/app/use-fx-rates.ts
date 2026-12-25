"use client";
import { useCallback, useState } from "react";
import { sanitizeFxRates } from "./sanitize";
import type { FxRates } from "./types";
import { OWN_CALL_HEADERS } from "./own-call-header";

/**
 * Fetches ECB rates from /api/ecb on demand. `onLoaded` receives the sanitized
 * table so the caller can cache it into the workspace (workspace.fxRates).
 *
 * `sessionRates` (§476) is the table the LAST SUCCESSFUL `refresh` of THIS mount
 * fetched, and `null` until one succeeds; a failed refresh never clears or sets
 * it. The baseline-currency switch converts at today's rate, so it reads this,
 * never the cached `workspace.fxRates`, which can be months old.
 */
export function useFxRates(onLoaded: (fx: FxRates) => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionRates, setSessionRates] = useState<FxRates | null>(null);

  const refresh = useCallback(async (): Promise<string | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ecb", { headers: OWN_CALL_HEADERS });
      const body = await res.json();
      if (!res.ok) throw new Error(typeof body?.error === "string" ? body.error : `HTTP ${res.status}`);
      const fx = sanitizeFxRates(body);
      if (!fx) throw new Error("Invalid rate table");
      setSessionRates(fx);
      onLoaded(fx);
      return null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return msg;
    } finally {
      setLoading(false);
    }
  }, [onLoaded]);

  return { loading, error, refresh, sessionRates };
}
