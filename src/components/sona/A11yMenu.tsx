import { Accessibility } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useSona } from "@/lib/sona-store";

export function A11yMenu() {
  const { a11y, setA11y } = useSona();
  const rows: { key: keyof typeof a11y; label: string; hint: string }[] = [
    { key: "largeText", label: "Increase text size", hint: "Makes all text 12.5% larger" },
    { key: "reduceMotion", label: "Reduce motion", hint: "Turns off animations" },
    { key: "highContrast", label: "High contrast", hint: "Darker text and borders" },
  ];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Accessibility settings">
          <Accessibility />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="mb-3 text-sm font-semibold">Accessibility</p>
        <div className="space-y-3">
          {rows.map((r) => (
            <label key={r.key} className="flex cursor-pointer items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-medium">{r.label}</span>
                <span className="text-caption">{r.hint}</span>
              </span>
              <Switch checked={a11y[r.key]} onCheckedChange={(v) => setA11y({ [r.key]: v })} aria-label={r.label} />
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
