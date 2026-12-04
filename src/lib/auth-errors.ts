/**
 * Distinguishes "the account service could not be reached" (network/5xx —
 * retry, never sign the user out) from "this session is missing or invalid".
 */
export function isTransientAuthError(error: { name?: string; status?: number } | null | undefined) {
  if (!error) return false;
  return error.name === "AuthRetryableFetchError" || error.status === 0 || (typeof error.status === "number" && error.status >= 500);
}
