import logo from "@/assets/sona-logo.png.asset.json";
import { cn } from "@/lib/utils";

/** Official SONA logo, used as supplied (whitespace trimmed only). */
export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", onDark && "rounded-lg bg-card px-3 py-2 shadow-soft", className)}>
      <img src={logo.url} alt="SONA — Mental Wellness for Students" width={1174} height={447} className="h-full w-auto" />
    </span>
  );
}
