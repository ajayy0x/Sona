import { WifiOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSona } from "@/lib/sona-store";
import { toast } from "sonner";

export function OfflineBanner() {
  const { offline, setSimOffline } = useSona();
  const [checking, setChecking] = useState(false);
  if (!offline) return null;
  return (
    <div role="status" className="sticky top-[6.25rem] z-30 border-b border-cta/30 bg-cta-soft">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <WifiOff className="size-4 text-cta" /> You're offline. Crisis lines are cached and still available.
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={checking}
          onClick={() => {
            setChecking(true);
            setTimeout(() => {
              setChecking(false);
              if (navigator.onLine) {
                setSimOffline(false);
                toast.success("Back online");
              } else toast.error("Still offline — check your connection");
            }, 1200);
          }}
        >
          {checking ? "Checking…" : "Retry"}
        </Button>
      </div>
    </div>
  );
}
