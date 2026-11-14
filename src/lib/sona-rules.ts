// Business and safety rules for SONA. Kept pure so they can be unit tested.

export const MAX_DESCRIPTION_CHARS = 500;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB
export const ALLOWED_UPLOAD_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/jpg", "image/webp"];
export const MATCH_POLL_INTERVAL_MS = 3000;
export const MATCH_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
export const BOOKING_CHANGE_CUTOFF_MS = 2 * 60 * 60 * 1000; // 2 hours
export const SCHEDULED_JOIN_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
export const REMINDER_OFFSETS_MS = [24 * 60 * 60 * 1000, 60 * 60 * 1000, 10 * 60 * 1000];

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}/g;
const ADDRESS_RE =
  /\b\d{1,5}\s+(?:[A-Z][a-z]+\s){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Boulevard|Blvd|Court|Ct|Way|Close|Place|Pl|Terrace)\b\.?/g;

/** Removes phone numbers, email addresses and street addresses (PII auto-scrub). */
export function scrubPII(text: string): { text: string; removed: number } {
  let removed = 0;
  const count = () => {
    removed += 1;
    return "[removed]";
  };
  const out = text.replace(EMAIL_RE, count).replace(ADDRESS_RE, count).replace(PHONE_RE, count);
  return { text: out, removed };
}

export const CRISIS_KEYWORDS = [
  "suicide",
  "suicidal",
  "self-harm",
  "self harm",
  "hurt myself",
  "kill myself",
  "end my life",
  "want to die",
  "take my life",
];

/** True when text contains a crisis indicator — sets was_escalated=true. */
export function detectCrisis(text: string): boolean {
  const t = text.toLowerCase();
  return CRISIS_KEYWORDS.some((k) => t.includes(k));
}

/** Student email: .edu, .ac.uk, or any .ac.<country> domain. */
export function isStudentEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return false;
  const domain = e.split("@")[1] ?? "";
  return /\.edu$/.test(domain) || /\.ac\.[a-z]{2,}$/.test(domain);
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function passwordChecks(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    number: /\d/.test(pw),
  };
}

/** 0 = empty, 1 weak, 2 fair, 3 good, 4 strong */
export function passwordStrength(pw: string): number {
  if (!pw) return 0;
  const c = passwordChecks(pw);
  let score = [c.length, c.upper, c.number].filter(Boolean).length;
  if (score === 3 && (pw.length >= 12 || /[^A-Za-z0-9]/.test(pw))) score = 4;
  return Math.max(1, score);
}

export function isPasswordValid(pw: string): boolean {
  const c = passwordChecks(pw);
  return c.length && c.upper && c.number;
}

/** License format: 2–5 letter credential prefix, optional dash, 4–8 digits (e.g. LMFT-123456). */
export function isValidLicense(license: string): boolean {
  return /^[A-Z]{2,5}-?\d{4,8}$/i.test(license.trim());
}

export function validateUpload(file: { size: number; type: string }): string | null {
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) return "Upload a PDF or image (PNG, JPG, WEBP).";
  if (file.size > MAX_UPLOAD_BYTES) return "Upload too large. Maximum file size is 10MB.";
  return null;
}

/** Reschedule / cancel allowed up to 2 hours before the session starts. */
export function canModifyBooking(start: Date, now: Date = new Date()): boolean {
  return start.getTime() - now.getTime() >= BOOKING_CHANGE_CUTOFF_MS;
}

/** Scheduled Join button activates 5 minutes before start. */
export function isJoinWindowOpen(start: Date, now: Date = new Date()): boolean {
  return now.getTime() >= start.getTime() - SCHEDULED_JOIN_WINDOW_MS;
}

export function reminderTimes(start: Date): Date[] {
  return REMINDER_OFFSETS_MS.map((o) => new Date(start.getTime() - o));
}

/** Online count shown in the hero: other therapists + the console therapist when online. */
export function onlineTherapistCount(othersOnline: number, consoleTherapistOnline: boolean): number {
  return othersOnline + (consoleTherapistOnline ? 1 : 0);
}

export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}
