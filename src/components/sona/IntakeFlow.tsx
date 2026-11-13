import { useEffect, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Calendar, Check, CheckCircle2, Clock, Headphones, Loader2, Lock,
  MessageCircle, MicOff, Pencil, RefreshCw, ServerCrash, ShieldAlert, ShieldCheck, Sparkles, Video, VideoOff, WifiOff, X, XCircle, BookOpen, LifeBuoy,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CONCERNS, type CommMethod } from "@/lib/sona-data";
import { MATCH_POLL_INTERVAL_MS, MATCH_TIMEOUT_MS, MAX_DESCRIPTION_CHARS, detectCrisis, scrubPII } from "@/lib/sona-rules";
import { useSona } from "@/lib/sona-store";
import { CrisisLineList } from "./CrisisDialog";
import { cn } from "@/lib/utils";

type Phase =
  | "form" | "crisis" | "matching" | "found" | "none" | "cancelled" | "timeout" | "error" | "offline" | "permission" | "permission_denied" | "connecting";
type Outcome = "found" | "declined" | "none" | "error" | "offline" | "timeout";

export const METHODS: { id: CommMethod; label: string; desc: string; icon: typeof MessageCircle }[] = [
  { id: "chat", label: "Chat", desc: "Text messages, at your pace", icon: MessageCircle },
  { id: "audio", label: "Audio", desc: "Voice call, no camera", icon: Headphones },
  { id: "video", label: "Video", desc: "Face-to-face video call", icon: Video },
];

const METHOD_WAIT: Record<CommMethod, { available: boolean; wait: string }> = {
  chat: { available: true, wait: "under 3 min" },
  audio: { available: true, wait: "under 5 min" },
  video: { available: false, wait: "about 9 min" },
};

export function IntakeFlow() {
  const { intakeOpen, closeIntake } = useSona();
  return (
    <Dialog open={intakeOpen} onOpenChange={(o) => !o && closeIntake()}>
      <DialogContent className="max-h-[94vh] overflow-y-auto p-0 sm:max-w-2xl">
        {intakeOpen && <IntakeBody />}
      </DialogContent>
    </Dialog>
  );
}

function IntakeBody() {
  const { closeIntake, startSession, openCrisis, offline, onlineCount } = useSona();
  const [phase, setPhase] = useState<Phase>("form");
  const [step, setStep] = useState(1);
  const [concern, setConcern] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [method, setMethod] = useState<CommMethod | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [escalated, setEscalated] = useState(false);
  const [keywordModal, setKeywordModal] = useState(false);
  const [scrubbed, setScrubbed] = useState(0);
  const [caseNo, setCaseNo] = useState("");
  const [outcome, setOutcome] = useState<Outcome>("found");
  const [polls, setPolls] = useState(0);
  const [declinedNotice, setDeclinedNotice] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [countdown, setCountdown] = useState(15);
  const [connectStep, setConnectStep] = useState(0);
  const [mediaMode, setMediaMode] = useState<CommMethod>("chat");

  const concernLabel = CONCERNS.find((c) => c.id === concern)?.label ?? "";

  // Matching: poll every 3s; resolve according to demo outcome.
  useEffect(() => {
    if (phase !== "matching") return;
    const start = Date.now();
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    const timeout = setTimeout(() => setPhase("timeout"), MATCH_TIMEOUT_MS);
    let n = 0;
    const poll = setInterval(() => {
      n += 1;
      setPolls(n);
      if (offline || outcome === "offline") return setPhase("offline");
      if (outcome === "error" && n >= 1) return setPhase("error");
      if (outcome === "none" && n >= 2) return setPhase("none");
      if (outcome === "timeout" && n >= 1) return setPhase("timeout");
      if (outcome === "declined" && n === 1) return setDeclinedNotice(true);
      if (outcome === "declined" && n >= 3) return setPhase("found");
      if (outcome === "found" && n >= 2) return setPhase("found");
    }, MATCH_POLL_INTERVAL_MS);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
      clearTimeout(timeout);
    };
  }, [phase, outcome, offline]);

  // Countdown on Therapist Found
  useEffect(() => {
    if (phase !== "found") return;
    setCountdown(15);
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Connecting sequence
  useEffect(() => {
    if (phase !== "connecting") return;
    setConnectStep(0);
    const timers = [600, 1300, 2000].map((ms, i) => setTimeout(() => setConnectStep(i + 1), ms));
    const done = setTimeout(() => {
      startSession({
        caseNo,
        category: concernLabel,
        mode: mediaMode,
        view: "patient",
        therapistAlias: "Therapist #12",
        patientAlias: "Patient #4821",
        wasEscalated: escalated,
        roomToken: `sona_rt_${Math.random().toString(36).slice(2, 10)}`,
      });
    }, 2700);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    setError(null);
    if (step === 1 && !concern) return setError("Please choose what you'd like support with.");
    if (step === 2) {
      const r = scrubPII(desc);
      if (r.removed > 0) {
        setDesc(r.text);
        setScrubbed((s) => s + r.removed);
      }
      if (detectCrisis(desc)) {
        setEscalated(true);
        setKeywordModal(true);
        return;
      }
    }
    if (step === 3 && !method) return setError("Choose how you'd like to talk. You can change this later.");
    setStep((s) => Math.min(5, s + 1));
  };

  const submit = () => {
    if (offline) return setPhase("offline");
    setCaseNo(`C-${Math.floor(10000 + Math.random() * 89999)}`);
    setPolls(0);
    setDeclinedNotice(false);
    setElapsed(0);
    setPhase("matching");
  };

  const retry = () => {
    setPolls(0);
    setDeclinedNotice(false);
    setOutcome("found");
    setPhase("matching");
  };

  const join = (m: CommMethod) => {
    setMediaMode(m);
    if (m === "chat") setPhase("connecting");
    else setPhase("permission");
  };

  // ---------- Renders ----------
  if (phase === "crisis") {
    return (
      <Shell title="You deserve immediate support" icon={<ShieldAlert className="size-5 text-destructive" />} tone="danger">
        <div className="rounded-lg border border-destructive/40 bg-danger-soft p-4 text-sm">
          <p className="font-semibold text-destructive">Please contact emergency support now.</p>
          <p className="mt-1 text-foreground">SONA is for low-to-moderate support and can't help in a life-threatening situation. Your request was not added to the queue. Call one of these lines — they're free, confidential and open 24/7.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <BigLine label="United States" number="988" href="tel:988" />
          <BigLine label="UK · Samaritans" number="116 123" href="tel:116123" />
          <BigLine label="Local emergency" number="911 / 999 / 112" href="tel:112" />
        </div>
        <Collapsible>
          <CollapsibleTrigger className="text-sm font-medium text-brand-dark underline">More crisis lines</CollapsibleTrigger>
          <CollapsibleContent className="mt-3"><CrisisLineList compact /></CollapsibleContent>
        </Collapsible>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => { setPhase("form"); setStep(4); }}>I'm safe now — go back</Button>
          <Button variant="destructive" onClick={closeIntake}>Close</Button>
        </div>
      </Shell>
    );
  }

  if (phase === "matching") {
    return (
      <Shell title="Finding your therapist" icon={<Sparkles className="size-5 text-brand" />}>
        <div className="flex flex-col items-center py-6 text-center">
          <div className="relative grid size-28 place-items-center">
            <span className="absolute inset-0 rounded-full bg-brand/25 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-brand/20 animate-pulse-ring [animation-delay:0.6s]" />
            <span className="relative grid size-20 place-items-center rounded-full bg-brand-gradient text-primary-foreground shadow-glow">
              <Loader2 className="size-8 animate-spin" />
            </span>
          </div>
          <p className="mt-6 text-lg font-semibold">We are finding the best available therapist for you.</p>
          <p className="mt-1 text-sm text-muted-foreground">Estimated wait: <strong className="text-foreground">{method ? METHOD_WAIT[method].wait : "under 5 min"}</strong> · {onlineCount} therapists online</p>
          {declinedNotice && (
            <p className="animate-rise mt-4 rounded-lg bg-cta-soft px-3 py-2 text-sm">
              <RefreshCw className="mr-1 inline size-4 text-cta" /> A therapist couldn't take this request. You've been re-queued automatically — no action needed.
            </p>
          )}
          <p className="mt-4 text-caption">You're safe here. Take a slow breath while we connect you. · Case {caseNo} · Checked {polls}× · {elapsed}s</p>
        </div>
        <Collapsible>
          <CollapsibleTrigger className="text-caption underline">Prototype controls — simulate an outcome</CollapsibleTrigger>
          <CollapsibleContent className="mt-2 flex flex-wrap gap-2">
            {(["found", "declined", "none", "error", "offline", "timeout"] as Outcome[]).map((o) => (
              <Button key={o} size="sm" variant={outcome === o ? "default" : "outline"} onClick={() => setOutcome(o)}>
                {{ found: "Therapist found", declined: "Therapist declined", none: "No therapist", error: "Server error", offline: "Go offline", timeout: "Timeout" }[o]}
              </Button>
            ))}
          </CollapsibleContent>
        </Collapsible>
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => setPhase("cancelled")}><X /> Cancel request</Button>
        </div>
      </Shell>
    );
  }

  if (phase === "found") {
    return (
      <Shell title="Therapist found" icon={<CheckCircle2 className="size-5 text-success" />} tone="success">
        <div className="card-surface flex items-center gap-4 p-4">
          <span className="grid size-14 place-items-center rounded-full bg-brand-gradient text-lg font-bold text-primary-foreground">12</span>
          <div className="flex-1">
            <p className="font-semibold">Therapist #12</p>
            <p className="text-sm text-muted-foreground">LMFT · Anxiety, Academic Stress · 5 yrs</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-success"><span className="size-2 rounded-full bg-success" /> Ready · {method && METHODS.find((m) => m.id === method)?.label} session</p>
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          {countdown > 0 ? <>Your room is held for <strong className="text-foreground">{countdown}s</strong>. Join when you're ready.</> : "Your therapist is waiting in the room."}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setPhase("cancelled")}>Cancel</Button>
          <Button size="lg" onClick={() => join(method ?? "chat")}>Join Session <ArrowRight /></Button>
        </div>
      </Shell>
    );
  }

  if (phase === "permission") {
    const isVideo = mediaMode === "video";
    return (
      <Shell title={`Allow ${isVideo ? "camera and microphone" : "microphone"}`} icon={<Lock className="size-5 text-brand" />}>
        <div className="rounded-lg border bg-background p-4">
          <p className="text-sm font-medium">sona.app wants to use your {isVideo ? "camera and microphone" : "microphone"}</p>
          <p className="text-caption mt-1">Media is encrypted with DTLS-SRTP and never recorded.</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setPhase("permission_denied")}>Block</Button>
            <Button size="sm" onClick={() => setPhase("connecting")}>Allow</Button>
          </div>
        </div>
      </Shell>
    );
  }

  if (phase === "permission_denied") {
    const isVideo = mediaMode === "video";
    return (
      <StateCard
        icon={isVideo ? <VideoOff className="size-6" /> : <MicOff className="size-6" />}
        tone="warn"
        title={`${isVideo ? "Camera" : "Microphone"} permission denied`}
        body={`Your browser blocked ${isVideo ? "the camera" : "the microphone"}. Click the lock icon in your address bar, allow access, then try again — or continue with chat right away.`}
        actions={
          <>
            <Button variant="outline" onClick={() => setPhase("permission")}>Try again</Button>
            <Button onClick={() => join("chat")}>Continue with chat</Button>
          </>
        }
      />
    );
  }

  if (phase === "connecting") {
    const steps = ["Locking case and generating room token", "Establishing encrypted channel (TLS 1.3 / DTLS-SRTP)", "Connecting to Therapist #12"];
    return (
      <Shell title="Connecting securely…" icon={<Loader2 className="size-5 animate-spin text-brand" />}>
        <ul className="space-y-3 py-2">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-sm">
              {connectStep > i ? <CheckCircle2 className="size-5 text-success" /> : connectStep === i ? <Loader2 className="size-5 animate-spin text-brand" /> : <span className="size-5 rounded-full border" />}
              <span className={cn(connectStep >= i ? "text-foreground" : "text-muted-foreground")}>{s}</span>
            </li>
          ))}
        </ul>
      </Shell>
    );
  }

  if (phase === "none") {
    return (
      <StateCard
        icon={<Clock className="size-6" />}
        tone="warn"
        title="No therapist is available right now"
        body="Everyone is in a session at the moment. Here's what you can do next — your intake details are saved."
        actions={
          <div className="grid w-full gap-2 sm:grid-cols-2">
            <Button onClick={retry}><RefreshCw /> Retry matching</Button>
            <Button variant="outline" onClick={() => { closeIntake(); document.getElementById("booking")?.scrollIntoView(); }}><Calendar /> Schedule a future session</Button>
            <Button variant="outline" onClick={() => { closeIntake(); document.getElementById("resources")?.scrollIntoView(); }}><BookOpen /> Browse self-help resources</Button>
            <Button variant="dangerOutline" onClick={() => { closeIntake(); openCrisis(); }}><LifeBuoy /> Contact emergency services</Button>
          </div>
        }
      />
    );
  }

  if (phase === "cancelled") {
    return (
      <StateCard
        icon={<XCircle className="size-6" />}
        tone="neutral"
        title="Request cancelled"
        body="You've left the queue and no therapist was assigned. You can start again whenever you're ready."
        actions={
          <>
            <Button variant="outline" onClick={closeIntake}>Close</Button>
            <Button onClick={() => { setPhase("form"); setStep(5); }}>Start again</Button>
          </>
        }
      />
    );
  }

  if (phase === "timeout") {
    return (
      <StateCard
        icon={<Clock className="size-6" />}
        tone="warn"
        title="Matching timed out"
        body="We couldn't find a therapist within 10 minutes. This is unusual — please retry, or book a scheduled session."
        actions={
          <>
            <Button variant="outline" onClick={() => { closeIntake(); document.getElementById("booking")?.scrollIntoView(); }}>Schedule instead</Button>
            <Button onClick={retry}><RefreshCw /> Retry</Button>
          </>
        }
      />
    );
  }

  if (phase === "error") {
    return (
      <StateCard
        icon={<ServerCrash className="size-6" />}
        tone="danger"
        title="Something went wrong on our side"
        body="We couldn't submit your request (error 500). Nothing you did caused this. Your details are saved — please try again."
        actions={
          <>
            <Button variant="outline" onClick={closeIntake}>Close</Button>
            <Button onClick={retry}><RefreshCw /> Try again</Button>
          </>
        }
      />
    );
  }

  if (phase === "offline") {
    return (
      <StateCard
        icon={<WifiOff className="size-6" />}
        tone="warn"
        title="You're offline"
        body="We paused your request because your connection dropped. Crisis lines remain available offline."
        actions={
          <>
            <Button variant="dangerOutline" onClick={openCrisis}>Crisis lines</Button>
            <Button onClick={retry}><RefreshCw /> Retry</Button>
          </>
        }
      />
    );
  }

  // ---------- Form ----------
  return (
    <div className="p-5 sm:p-7">
      <DialogTitle className="text-xl font-semibold">Get support</DialogTitle>
      <DialogDescription className="mt-1 text-sm">Private intake · Step {step} of 5</DialogDescription>
      <Progress value={step * 20} className="mt-4 h-1.5" aria-label={`Step ${step} of 5`} />

      <div key={step} className="animate-rise mt-6 min-h-[18rem]">
        {step === 1 && (
          <fieldset>
            <legend className="text-base font-semibold">What would you like support with?</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CONCERNS.filter((c) => c.group === "common").map((c) => (
                <ChoiceCard key={c.id} selected={concern === c.id} onClick={() => { setConcern(c.id); setError(null); }}>{c.label}</ChoiceCard>
              ))}
            </div>
            <p className="mt-5 text-caption font-medium uppercase tracking-wider">Clinical intake categories</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {CONCERNS.filter((c) => c.group === "prd").map((c) => (
                <ChoiceCard key={c.id} selected={concern === c.id} onClick={() => { setConcern(c.id); setError(null); }}>{c.label}</ChoiceCard>
              ))}
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <div>
            <label htmlFor="intake-desc" className="text-base font-semibold">Tell us a little about what's going on <span className="font-normal text-muted-foreground">(optional)</span></label>
            <Textarea
              id="intake-desc"
              value={desc}
              maxLength={MAX_DESCRIPTION_CHARS}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="For example: exams start next week and I can't sleep or focus…"
              className="mt-3 min-h-40 bg-background"
            />
            <div className="mt-2 flex items-center justify-between text-caption">
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-success" /> PII auto-scrub on</span>
              <span className={cn(desc.length > 450 && "font-semibold text-cta")}>{desc.length} / {MAX_DESCRIPTION_CHARS}</span>
            </div>
            <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm text-brand-dark">
              Phone numbers, email addresses and street addresses are automatically removed for your privacy.
              {scrubbed > 0 && <strong> {scrubbed} item{scrubbed > 1 ? "s" : ""} removed.</strong>}
            </p>
          </div>
        )}

        {step === 3 && (
          <fieldset>
            <legend className="text-base font-semibold">How would you like to talk?</legend>
            <p className="text-sm text-muted-foreground">You can switch between chat, audio and video during the session.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {METHODS.map((m) => {
                const w = METHOD_WAIT[m.id];
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setMethod(m.id); setError(null); }}
                    aria-pressed={method === m.id}
                    className={cn("card-surface card-hover flex flex-col items-start gap-2 p-4 text-left", method === m.id && "border-brand ring-2 ring-brand/30")}
                  >
                    <m.icon className="size-6 text-brand" />
                    <span className="font-semibold">{m.label}</span>
                    <span className="text-caption">{m.desc}</span>
                    <span className={cn("mt-1 text-xs font-medium", w.available ? "text-success" : "text-cta")}>{w.available ? `Available · ${w.wait}` : `High demand · ${w.wait}`}</span>
                  </button>
                );
              })}
            </div>
            {method === "video" && (
              <div className="animate-rise mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cta/40 bg-cta-soft p-3 text-sm">
                <span>Video therapists are busy right now. <strong>Chat</strong> is available in under 3 minutes.</span>
                <Button size="sm" variant="outline" onClick={() => setMethod("chat")}>Switch to Chat</Button>
              </div>
            )}
          </fieldset>
        )}

        {step === 4 && (
          <div className="rounded-xl border-2 border-destructive/40 bg-danger-soft p-6 text-center">
            <ShieldAlert className="mx-auto size-10 text-destructive" />
            <p className="mt-3 text-lg font-semibold">Safety check</p>
            <p className="mt-1 text-xl font-bold">Are you currently in a life-threatening situation?</p>
            <p className="mt-2 text-sm text-muted-foreground">Your answer helps us get you the right help, fast.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button size="lg" variant="destructive" onClick={() => { setEscalated(true); setPhase("crisis"); }}>Yes, I need help now</Button>
              <Button size="lg" variant="outline" onClick={() => setStep(5)}>No, I'm safe</Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <p className="text-base font-semibold">Review your request</p>
            <dl className="mt-4 divide-y rounded-lg border bg-background">
              <ReviewRow label="Concern" value={concernLabel} onEdit={() => setStep(1)} />
              <ReviewRow label="Communication" value={METHODS.find((m) => m.id === method)?.label ?? ""} onEdit={() => setStep(3)} />
              <ReviewRow label="Additional notes" value={desc || "None"} onEdit={() => setStep(2)} />
            </dl>
            {escalated && (
              <p className="mt-3 flex items-start gap-2 rounded-lg bg-danger-soft p-3 text-sm">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" /> Your therapist will see a safety flag so they can check in with you first.
              </p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-caption"><Lock className="size-3.5" /> You'll appear as Patient #4821. Your name is never shared.</p>
          </div>
        )}
      </div>

      {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}

      {step !== 4 && (
        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => (step === 1 ? closeIntake() : setStep(step - 1))}>
            <ArrowLeft /> {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 5 ? (
            <Button onClick={next}>Continue <ArrowRight /></Button>
          ) : (
            <Button variant="cta" size="lg" onClick={submit}>Submit request <ArrowRight /></Button>
          )}
        </div>
      )}

      {keywordModal && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="kw-title">
          <div className="animate-rise w-full max-w-md rounded-xl bg-card p-6 shadow-lift">
            <ShieldAlert className="size-8 text-destructive" />
            <p id="kw-title" className="mt-3 text-lg font-semibold">We noticed something important</p>
            <p className="mt-1 text-sm text-muted-foreground">Some of what you wrote suggests you might be thinking about hurting yourself. You're not alone. If you're in danger, please call an emergency line now.</p>
            <div className="mt-4 grid gap-2">
              <Button variant="destructive" onClick={() => { setKeywordModal(false); setPhase("crisis"); }}>Show emergency lines</Button>
              <Button variant="outline" onClick={() => { setKeywordModal(false); setStep(3); }}>I'm safe — continue to a therapist</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChoiceCard({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-12 items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-sm font-medium transition-all hover:border-brand hover:bg-brand-soft",
        selected && "border-brand bg-brand-soft text-brand-dark ring-2 ring-brand/25",
      )}
    >
      {children}
      {selected && <Check className="size-4 shrink-0 text-brand" />}
    </button>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 p-3">
      <div className="min-w-0">
        <dt className="text-caption">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
      </div>
      <Button variant="ghost" size="sm" onClick={onEdit}><Pencil /> Edit</Button>
    </div>
  );
}

function Shell({ title, icon, children, tone }: { title: string; icon: React.ReactNode; children: React.ReactNode; tone?: "danger" | "success" }) {
  return (
    <div className="space-y-5 p-5 sm:p-7">
      <div className="flex items-center gap-2">
        <span className={cn("grid size-9 place-items-center rounded-full bg-brand-soft", tone === "danger" && "bg-danger-soft", tone === "success" && "bg-success-soft")}>{icon}</span>
        <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
      </div>
      <DialogDescription className="sr-only">{title}</DialogDescription>
      {children}
    </div>
  );
}

function StateCard({ icon, title, body, actions, tone }: { icon: React.ReactNode; title: string; body: string; actions: React.ReactNode; tone: "warn" | "danger" | "neutral" }) {
  return (
    <div className="flex flex-col items-center p-7 text-center">
      <span className={cn("grid size-14 place-items-center rounded-full", tone === "warn" && "bg-cta-soft text-cta", tone === "danger" && "bg-danger-soft text-destructive", tone === "neutral" && "bg-muted text-muted-foreground")}>{icon}</span>
      <DialogTitle className="mt-4 text-xl font-semibold">{title}</DialogTitle>
      <DialogDescription className="mt-2 max-w-md text-sm">{body}</DialogDescription>
      <div className="mt-6 flex w-full flex-wrap justify-center gap-2">{actions}</div>
    </div>
  );
}

function BigLine({ label, number, href }: { label: string; number: string; href: string }) {
  return (
    <a href={href} className="rounded-xl border-2 border-destructive/30 bg-card p-4 text-center transition-colors hover:bg-danger-soft">
      <span className="text-caption block">{label}</span>
      <span className="mt-1 block text-2xl font-bold text-destructive">{number}</span>
    </a>
  );
}

