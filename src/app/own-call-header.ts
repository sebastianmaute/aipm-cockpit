// The header the app puts on its own calls to the guarded /api routes. A page on another site cannot send it: a
// custom header makes the browser ask this server first (a CORS preflight), and no route allows that. Read by
// `isCrossSite` (`api/_shared/request-guards.ts`) and the AI relay (`api/ai/_relay.ts`). The name is public and proves nothing about a script.
export const OWN_CALL_HEADER = "x-aipm-cockpit";

export const OWN_CALL_HEADERS: Readonly<Record<string, string>> = { [OWN_CALL_HEADER]: "1" };
