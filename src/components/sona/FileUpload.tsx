import { FileCheck2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { validateUpload } from "@/lib/sona-rules";
import { cn } from "@/lib/utils";

export interface UploadState {
  name: string;
  size: number;
  progress: number;
  done: boolean;
}

/** License document upload: PDF/image, max 10MB, simulated progress. */
export function FileUpload({ onChange, id = "license-upload" }: { onChange: (u: UploadState | null) => void; id?: string }) {
  const [file, setFile] = useState<UploadState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => {
    onChangeRef.current(file);
  }, [file]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    const err = validateUpload({ size: f.size, type: f.type });
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    const st: UploadState = { name: f.name, size: f.size, progress: 0, done: false };
    setFile(st);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setFile((p) => {
        if (!p) return p;
        const progress = Math.min(100, p.progress + 8 + Math.random() * 14);
        const next = { ...p, progress, done: progress >= 100 };
        if (next.done && timer.current) clearInterval(timer.current);
        return next;
      });
    }, 180);
  };

  return (
    <div>
      {!file ? (
        <label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed bg-background p-5 text-center transition-colors hover:border-brand hover:bg-brand-soft",
            error && "border-destructive bg-danger-soft",
          )}
        >
          <Upload className="size-5 text-brand" />
          <span className="text-sm font-medium">Upload license document</span>
          <span className="text-caption">PDF or image · max 10MB</span>
          <input id={id} type="file" accept="application/pdf,image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      ) : (
        <div className="rounded-lg border bg-background p-3">
          <div className="flex items-center gap-3">
            <FileCheck2 className={cn("size-5 shrink-0", file.done ? "text-success" : "text-brand")} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-caption">{(file.size / 1024 / 1024).toFixed(2)} MB · {file.done ? "Uploaded · encrypted (S3 SSE-S3)" : `Uploading ${Math.round(file.progress)}%`}</p>
            </div>
            <button type="button" aria-label="Remove file" className="rounded p-1 hover:bg-muted" onClick={() => setFile(null)}>
              <X className="size-4" />
            </button>
          </div>
          <Progress value={file.progress} className="mt-2 h-1.5" />
        </div>
      )}
      {error && <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
