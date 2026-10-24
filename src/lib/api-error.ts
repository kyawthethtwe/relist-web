import axios from "axios";

/**
 * The reason a backend call failed, fit to show the user. Nest puts it in the
 * response body's `message` (an array for validation errors); axios's own
 * message is only "Request failed with status code 401".
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error) || !error.response) {
    return fallback;
  }

  const { status, data } = error.response;
  // The rate limiter's body reads "ThrottlerException: Too Many Requests", and
  // a 5xx body says nothing the user can act on.
  if (status === 429) return "Too many attempts. Please try again later.";
  if (status >= 500) return fallback;

  const message = data?.message;
  return (Array.isArray(message) ? message.join(", ") : message) || fallback;
}

/**
 * The request went out but no response came back: it timed out, or the
 * connection dropped. For a call that creates an order or moves money the
 * server may still have done the work, so the UI must not report a plain
 * failure and invite a retry that would do it twice.
 */
export function isNoResponseError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response && error.code !== "ERR_CANCELED";
}

/** The HTTP status the backend answered with, or undefined when there was no response. */
export function getApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
