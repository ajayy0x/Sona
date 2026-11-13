import { describe, expect, it } from "vitest";
import {
  canModifyBooking,
  detectCrisis,
  isJoinWindowOpen,
  isPasswordValid,
  isStudentEmail,
  isValidLicense,
  onlineTherapistCount,
  reminderTimes,
  scrubPII,
  validateUpload,
} from "@/lib/sona-rules";

describe("PII auto-scrub", () => {
  it("removes phone numbers, emails and street addresses", () => {
    const r = scrubPII("Call me on 07700 900123 or mail alex@uni.edu, I live at 12 Baker Street");
    expect(r.text).not.toContain("07700");
    expect(r.text).not.toContain("alex@uni.edu");
    expect(r.text).not.toContain("Baker Street");
    expect(r.removed).toBe(3);
  });
});

describe("crisis detection", () => {
  it("flags suicide, self-harm and hurt myself", () => {
    expect(detectCrisis("I keep thinking about suicide")).toBe(true);
    expect(detectCrisis("thoughts of self-harm")).toBe(true);
    expect(detectCrisis("I might hurt myself")).toBe(true);
  });
  it("does not flag ordinary exam stress", () => {
    expect(detectCrisis("Exam stress is really getting to me lately")).toBe(false);
  });
});

describe("student email", () => {
  it("accepts .edu, .ac.uk and .ac.* domains", () => {
    expect(isStudentEmail("alex@stanford.edu")).toBe(true);
    expect(isStudentEmail("sam@ucl.ac.uk")).toBe(true);
    expect(isStudentEmail("kim@unilag.ac.ng")).toBe(true);
  });
  it("rejects personal email domains", () => {
    expect(isStudentEmail("alex@gmail.com")).toBe(false);
  });
});

describe("password rules", () => {
  it("requires 8 chars, 1 uppercase and 1 number", () => {
    expect(isPasswordValid("Sona2026")).toBe(true);
    expect(isPasswordValid("sona2026")).toBe(false);
    expect(isPasswordValid("SonaSona")).toBe(false);
    expect(isPasswordValid("Son2")).toBe(false);
  });
});

describe("therapist credentials", () => {
  it("validates license format", () => {
    expect(isValidLicense("LMFT-123456")).toBe(true);
    expect(isValidLicense("12345")).toBe(false);
  });
  it("rejects uploads over 10MB", () => {
    expect(validateUpload({ size: 11 * 1024 * 1024, type: "application/pdf" })).toMatch(/too large/);
    expect(validateUpload({ size: 2 * 1024 * 1024, type: "application/pdf" })).toBeNull();
  });
});

describe("booking rules", () => {
  const now = new Date("2026-11-13T12:00:00Z");
  it("allows reschedule/cancel only 2+ hours before start", () => {
    expect(canModifyBooking(new Date("2026-11-13T14:00:00Z"), now)).toBe(true);
    expect(canModifyBooking(new Date("2026-11-13T13:30:00Z"), now)).toBe(false);
  });
  it("opens the Join button 5 minutes before start", () => {
    expect(isJoinWindowOpen(new Date("2026-11-13T12:05:00Z"), now)).toBe(true);
    expect(isJoinWindowOpen(new Date("2026-11-13T12:06:00Z"), now)).toBe(false);
  });
  it("sends reminders 24h, 1h and 10 minutes before", () => {
    const start = new Date("2026-11-14T12:00:00Z");
    expect(reminderTimes(start).map((d) => d.toISOString())).toEqual([
      "2026-11-13T12:00:00.000Z",
      "2026-11-14T11:00:00.000Z",
      "2026-11-14T11:50:00.000Z",
    ]);
  });
});

describe("online therapist count", () => {
  it("drops by one when the console therapist goes offline", () => {
    expect(onlineTherapistCount(11, true)).toBe(12);
    expect(onlineTherapistCount(11, false)).toBe(11);
  });
});
