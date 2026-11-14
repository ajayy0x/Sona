import { Phone, ShieldAlert, ExternalLink } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CRISIS_LINES } from "@/lib/sona-data";
import { useSona } from "@/lib/sona-store";

export function CrisisLineList({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? "grid gap-2" : "grid gap-3 sm:grid-cols-2"}>
      {CRISIS_LINES.map((l) => (
        <li key={l.region + l.name}>
          <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="card-surface card-hover flex items-center gap-3 p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-danger-soft text-destructive">
              {l.href.startsWith("http") ? <ExternalLink className="size-4" /> : <Phone className="size-4" />}
            </span>
            <span className="min-w-0">
              <span className="text-caption block">{l.region}</span>
              <span className="block truncate text-sm font-semibold">{l.name}</span>
              <span className="block text-sm font-bold text-destructive">{l.contact}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function CrisisDialog() {
  const { crisisOpen, closeCrisis } = useSona();
  return (
    <Dialog open={crisisOpen} onOpenChange={(o) => !o && closeCrisis()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="size-5" /> Emergency help
          </DialogTitle>
          <DialogDescription>
            If you are in immediate danger, call your local emergency number now (911 in the US, 999 in the UK, 112 in Europe). SONA does not contact emergency services on your behalf.
          </DialogDescription>
        </DialogHeader>
        <CrisisLineList />
        <p className="text-caption">
          This directory is cached on your device so it works offline. <Link to="/" hash="safety" onClick={closeCrisis} className="font-medium text-brand-dark underline">Open full crisis directory</Link>
        </p>
      </DialogContent>
    </Dialog>
  );
}
