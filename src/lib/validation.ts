// Client-side checks that mirror the backend zod rules (src/validators/common.js).
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^\+?[0-9\s-]{7,15}$/;

export const validators = {
  name: (v: string) => (v.trim().length < 2 ? 'Name is too short' : v.trim().length > 100 ? 'Name is too long' : ''),
  email: (v: string) => (!EMAIL_RE.test(v.trim()) ? 'Enter a valid email address' : ''),
  phone: (v: string) => (!PHONE_RE.test(v.trim()) ? 'Enter a valid phone number (7–15 digits)' : ''),
  password: (v: string) =>
    v.length < 8
      ? 'Password must be at least 8 characters'
      : !/[A-Za-z]/.test(v)
        ? 'Password must contain a letter'
        : !/\d/.test(v)
          ? 'Password must contain a number'
          : v.length > 72
            ? 'Password must be at most 72 characters'
            : '',
};

export type Errors = Record<string, string>;
export const hasErrors = (e: Errors) => Object.values(e).some(Boolean);

/** Only allow same-site relative redirects. */
export const safeNext = (next: string | null | undefined, fallback = '/') =>
  next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
