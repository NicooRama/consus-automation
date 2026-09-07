/**
 * Pulls the message out of an API error. The server answers with node-core's
 * `ApiError` shape (`{status, title, detail}`), so `detail` carries the reason.
 */
export const getAuthenticationError = (error: any, fallback: string): string =>
    error?.response?.data?.detail ?? error?.response?.data?.error ?? fallback;
