import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CommMethod } from "./sona-data";
import { onlineTherapistCount } from "./sona-rules";

export type Role = "patient" | "therapist";

export interface SonaUser {
  name: string;
  email: string;
  role: Role;
  alias: string;
  status: "active" | "under_review" | "verified";
  verified: boolean;
}

export interface Booking {
  id: string;
  therapistId: string;
  therapistAlias: string;
  start: string; // ISO
  method: CommMethod;
  timezone: string;
}

export interface SessionConfig {
  caseNo: string;
  category: string;
  mode: CommMethod;
  view: "patient" | "therapist";
  therapistAlias: string;
  patientAlias: string;
  wasEscalated?: boolean;
  roomToken?: string;
}

export interface PendingTherapist {
  id: string;
  alias: string;
  name: string;
  license: string;
  specialization: string;
  submitted: string;
  status: "pending" | "approved" | "rejected" | "info_requested";
}

export interface PastSession {
  id: string;
  date: string;
  category: string;
  durationMin: number;
  method: CommMethod;
}

export type AuthView = "login" | "signup" | "forgot" | "reset" | "verify" | "under_review" | "expired";

interface A11y {
  reduceMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
}

interface SonaState {
  // availability
  consoleOnline: boolean;
  setConsoleOnline: (v: boolean) => void;
  onlineCount: number;
  // auth
  user: SonaUser | null;
  setUser: (u: SonaUser | null) => void;
  registeredEmails: string[];
  registerEmail: (e: string) => void;
  authView: AuthView | null;
  openAuth: (v: AuthView) => void;
  closeAuth: () => void;
  // flows
  intakeOpen: boolean;
  openIntake: () => void;
  closeIntake: () => void;
  crisisOpen: boolean;
  openCrisis: () => void;
  closeCrisis: () => void;
  session: SessionConfig | null;
  startSession: (s: SessionConfig) => void;
  endSession: () => void;
  // data
  bookings: Booking[];
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, start: string) => void;
  cancelBooking: (id: string) => void;
  savedResources: string[];
  toggleSaved: (id: string) => void;
  readProgress: Record<string, number>;
  setReadProgress: (id: string, pct: number) => void;
  pastSessions: PastSession[];
  addPastSession: (p: PastSession) => void;
  pendingTherapists: PendingTherapist[];
  addPendingTherapist: (p: PendingTherapist) => void;
  setPendingStatus: (id: string, s: PendingTherapist["status"]) => void;
  flash: string | null;
  setFlash: (m: string | null) => void;
  // system
  offline: boolean;
  setSimOffline: (v: boolean) => void;
  a11y: A11y;
  setA11y: (a: Partial<A11y>) => void;
}

const Ctx = createContext<SonaState | null>(null);

const OTHERS_ONLINE = 11;
const STORAGE_KEY = "sona-prototype-v1";

const seedPast: PastSession[] = [
  { id: "S-8841", date: "2026-11-02T15:00:00Z", category: "Academic Stress", durationMin: 42, method: "chat" },
  { id: "S-8102", date: "2026-10-21T18:30:00Z", category: "Anxiety", durationMin: 35, method: "video" },
];

const seedPending: PendingTherapist[] = [
  { id: "P-301", alias: "Therapist #58", name: "Dr. Maya Okafor", license: "LPC-448210", specialization: "Anxiety", submitted: "2h ago", status: "pending" },
  { id: "P-302", alias: "Therapist #59", name: "James Whitfield, LCSW", license: "LCSW-90321", specialization: "Depression", submitted: "6h ago", status: "pending" },
  { id: "P-303", alias: "Therapist #60", name: "Dr. Priya Raman", license: "PSY-221907", specialization: "Trauma", submitted: "1d ago", status: "pending" },
];

export function SonaProvider({ children }: { children: ReactNode }) {
  const [consoleOnline, setConsoleOnline] = useState(true);
  const [user, setUser] = useState<SonaUser | null>(null);
  const [registeredEmails, setRegisteredEmails] = useState<string[]>(["taken@university.edu", "alex@university.edu"]);
  const [authView, setAuthView] = useState<AuthView | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const [session, setSession] = useState<SessionConfig | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [savedResources, setSaved] = useState<string[]>([]);
  const [readProgress, setRP] = useState<Record<string, number>>({ "exam-anxiety": 40 });
  const [pastSessions, setPast] = useState<PastSession[]>(seedPast);
  const [pendingTherapists, setPending] = useState<PendingTherapist[]>(seedPending);
  const [flash, setFlash] = useState<string | null>(null);
  const [netOffline, setNetOffline] = useState(false);
  const [simOffline, setSimOffline] = useState(false);
  const [a11y, setA11yState] = useState<A11y>({ reduceMotion: false, largeText: false, highContrast: false });
  const hydrated = useRef(false);

  // Load persisted prototype data after hydration.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.user) setUser(d.user);
        if (Array.isArray(d.bookings)) setBookings(d.bookings);
        if (Array.isArray(d.savedResources)) setSaved(d.savedResources);
        if (d.readProgress) setRP(d.readProgress);
        if (Array.isArray(d.pastSessions)) setPast(d.pastSessions);
        if (Array.isArray(d.registeredEmails)) setRegisteredEmails(d.registeredEmails);
        if (d.a11y) setA11yState(d.a11y);
      }
    } catch {
      /* ignore corrupt storage */
    }
    hydrated.current = true;
    setNetOffline(!navigator.onLine);
    const on = () => setNetOffline(false);
    const off = () => setNetOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, bookings, savedResources, readProgress, pastSessions, registeredEmails, a11y }),
    );
  }, [user, bookings, savedResources, readProgress, pastSessions, registeredEmails, a11y]);

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("a11y-reduce-motion", a11y.reduceMotion);
    el.classList.toggle("a11y-large", a11y.largeText);
    el.classList.toggle("a11y-contrast", a11y.highContrast);
  }, [a11y]);

  const setA11y = useCallback((a: Partial<A11y>) => setA11yState((p) => ({ ...p, ...a })), []);

  const value = useMemo<SonaState>(
    () => ({
      consoleOnline,
      setConsoleOnline,
      onlineCount: onlineTherapistCount(OTHERS_ONLINE, consoleOnline),
      user,
      setUser,
      registeredEmails,
      registerEmail: (e) => setRegisteredEmails((p) => [...p, e.toLowerCase()]),
      authView,
      openAuth: (v) => setAuthView(v),
      closeAuth: () => setAuthView(null),
      intakeOpen,
      openIntake: () => setIntakeOpen(true),
      closeIntake: () => setIntakeOpen(false),
      crisisOpen,
      openCrisis: () => setCrisisOpen(true),
      closeCrisis: () => setCrisisOpen(false),
      session,
      startSession: (s) => {
        setIntakeOpen(false);
        setSession(s);
      },
      endSession: () => setSession(null),
      bookings,
      addBooking: (b) => setBookings((p) => [...p, b].sort((a, c) => a.start.localeCompare(c.start))),
      updateBooking: (id, start) => setBookings((p) => p.map((b) => (b.id === id ? { ...b, start } : b))),
      cancelBooking: (id) => setBookings((p) => p.filter((b) => b.id !== id)),
      savedResources,
      toggleSaved: (id) => setSaved((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
      readProgress,
      setReadProgress: (id, pct) => setRP((p) => ({ ...p, [id]: Math.max(p[id] ?? 0, pct) })),
      pastSessions,
      addPastSession: (s) => setPast((p) => [s, ...p]),
      pendingTherapists,
      addPendingTherapist: (t) => setPending((p) => [t, ...p]),
      setPendingStatus: (id, s) => setPending((p) => p.map((t) => (t.id === id ? { ...t, status: s } : t))),
      flash,
      setFlash,
      offline: netOffline || simOffline,
      setSimOffline,
      a11y,
      setA11y,
    }),
    [consoleOnline, user, registeredEmails, authView, intakeOpen, crisisOpen, session, bookings, savedResources, readProgress, pastSessions, pendingTherapists, flash, netOffline, simOffline, a11y, setA11y],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSona(): SonaState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSona must be used inside SonaProvider");
  return v;
}
