"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Check, CircleAlert, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, Dialog, ICON, ICON_14, ICON_24, Spinner } from "@/components/ui";
import { FileIcon } from "./bits";
import { MAX_UPLOAD_BYTES, formatBytes, type FileKind, type IndexStatus } from "./data";

export type UploadItem = {
  id: string;
  name: string;
  size: number;
  kind: FileKind;
};

type Phase = "ready" | "uploading" | "uploaded";
type Row = UploadItem & { phase: Phase; progress: number; delay: number };

const ACCEPT = ".doc,.docx,.pdf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** Returns the file kind, or null when the name is not a Word or PDF file. */
function kindOf(name: string): FileKind | null {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf")) return "pdf";
  if (n.endsWith(".docx") || n.endsWith(".doc")) return "docx";
  return null;
}

function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className="h-1.5 w-full overflow-hidden rounded-full bg-meter-track"
    >
      <div className="h-full rounded-full bg-accent-solid transition-[width] duration-100 ease-linear" style={{ width: `${value}%` }} />
    </div>
  );
}

/**
 * Add-files dialog. Nothing is sent anywhere: files are only listed here, then handed to `onStart`,
 * which adds them to the Past proposals list as Processing. Progress is simulated.
 * The component stays mounted while closed so an upload keeps running if the user dismisses the dialog.
 */
export function UploadDialog({
  open,
  onClose,
  onStart,
  statusById,
}: {
  open: boolean;
  onClose: () => void;
  onStart: (items: UploadItem[]) => void;
  statusById: Record<string, IndexStatus | undefined>;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const inputRef = useRef<HTMLInputElement>(null);
  const counter = useRef(0);

  const started = rows.some((r) => r.phase !== "ready");
  const uploading = rows.some((r) => r.phase === "uploading");
  const allDone = rows.length > 0 && rows.every((r) => r.phase === "uploaded" && statusById[r.id] === "Indexed");

  // Reset when the dialog is reopened or closed, unless an upload is still running.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!uploading && (open ? allDone || !started : true)) {
      setRows([]);
      setErrors([]);
    }
  }

  // One interval drives every progress bar while any file is uploading.
  useEffect(() => {
    if (!uploading) return;
    const t = setInterval(() => {
      setRows((cur) =>
        cur.map((r) => {
          if (r.phase !== "uploading") return r;
          if (r.delay > 0) return { ...r, delay: r.delay - 1 };
          const progress = Math.min(100, r.progress + 9 + ((r.name.length * 7) % 7));
          return progress >= 100 ? { ...r, progress: 100, phase: "uploaded" } : { ...r, progress };
        }),
      );
    }, 100);
    return () => clearInterval(t);
  }, [uploading]);

  function addFiles(list: FileList | File[]) {
    const problems: string[] = [];
    const next: Row[] = [];
    const seen = new Set(rows.map((r) => r.name.toLowerCase()));
    for (const f of Array.from(list)) {
      const kind = kindOf(f.name);
      if (!kind) {
        problems.push(`${f.name} is not a Word or PDF file. Choose a .doc, .docx, or .pdf file.`);
      } else if (f.size === 0) {
        problems.push(`${f.name} is empty. Choose a file that has content.`);
      } else if (f.size > MAX_UPLOAD_BYTES) {
        problems.push(`${f.name} is ${formatBytes(f.size)}. Files can be up to 25 MB, so compress it or split it first.`);
      } else if (seen.has(f.name.toLowerCase())) {
        problems.push(`${f.name} is already in the list.`);
      } else {
        seen.add(f.name.toLowerCase());
        next.push({ id: `up-${++counter.current}-${Date.now()}`, name: f.name, size: f.size, kind, phase: "ready", progress: 0, delay: 0 });
      }
    }
    setErrors(problems);
    if (next.length) setRows((cur) => [...cur, ...next]);
  }

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = "";
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function start() {
    const ready = rows.filter((r) => r.phase === "ready");
    if (!ready.length) return;
    onStart(ready.map(({ id, name, size, kind }) => ({ id, name, size, kind })));
    const order = ready.map((r) => r.id);
    setRows((cur) => cur.map((r) => (r.phase === "ready" ? { ...r, phase: "uploading", delay: order.indexOf(r.id) * 3 } : r)));
    setErrors([]);
  }

  const readyCount = rows.filter((r) => r.phase === "ready").length;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Upload files"
      description="Add your past proposals as Word or PDF files, up to 25 MB each. Tender indexes the text so it can draft from your past work."
      footer={
        <>
          {readyCount > 0 && (
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          )}
          {readyCount > 0 ? (
            <Button variant="primary" leftIcon={<Upload {...ICON} />} onClick={start}>
              Add {readyCount} {readyCount === 1 ? "file" : "files"}
            </Button>
          ) : (
            <Button variant={allDone ? "primary" : "secondary"} onClick={onClose}>
              {started && !allDone ? "Close, keep indexing" : "Done"}
            </Button>
          )}
        </>
      }
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1 rounded-[20px] border border-dashed px-4 py-8 text-center transition-colors duration-[120ms]",
          dragging ? "border-accent-solid bg-accent-tint" : "border-border-strong bg-surface-2 hover:border-text-3",
        )}
      >
        <Upload {...ICON_24} className="text-text-2" aria-hidden="true" />
        <p className="type-label mt-1 text-text-1">Drag and drop files here</p>
        <p className="type-body-s text-text-2">Word (.doc, .docx) or PDF, up to 25 MB each</p>
        <Button variant="secondary" size="sm" className="mt-3" data-autofocus>
          Choose files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          onChange={onPick}
          onClick={(e) => e.stopPropagation()}
          className="hidden"
          tabIndex={-1}
          aria-label="Choose Word or PDF files"
        />
      </div>

      {errors.length > 0 && (
        <div role="alert" className="mt-3 rounded-[16px] bg-chip-danger-bg px-4 py-3">
          <ul className="flex flex-col gap-1">
            {errors.map((e) => (
              <li key={e} className="type-body-s flex items-start gap-2 text-chip-danger-fg">
                <CircleAlert {...ICON_14} className="mt-[3px] shrink-0" aria-hidden="true" />
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {rows.length > 0 && (
        <ul aria-label="Selected files" className="mt-4 border-t border-border">
          {rows.map((r) => {
            const status = statusById[r.id];
            const indexed = r.phase === "uploaded" && status === "Indexed";
            const label =
              r.phase === "ready" ? "Ready to add" : r.phase === "uploading" ? "Uploading" : indexed ? "Indexed" : "Processing";
            return (
              <li key={r.id} className="flex items-center gap-3 border-b border-border py-3">
                <FileIcon kind={r.kind} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate type-body-s font-medium text-text-1">{r.name}</span>
                    <span className="type-num-s shrink-0 text-text-3">{formatBytes(r.size)}</span>
                  </div>
                  {r.phase === "uploading" ? (
                    <div className="mt-1.5">
                      <ProgressBar value={r.progress} label={`Uploading ${r.name}`} />
                    </div>
                  ) : null}
                  <p
                    className={cn(
                      "type-caption mt-0.5 flex items-center gap-1",
                      indexed ? "text-chip-success-fg" : "text-text-3",
                    )}
                    role={r.phase === "uploaded" ? "status" : undefined}
                  >
                    {indexed ? <Check {...ICON_14} aria-hidden="true" /> : r.phase === "uploaded" ? <Spinner size={12} /> : null}
                    {r.phase === "uploading" ? `${label}, ${Math.round(r.progress)}%` : label}
                  </p>
                </div>
                {r.phase === "ready" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={`Remove ${r.name}`}
                    onClick={() => setRows((cur) => cur.filter((x) => x.id !== r.id))}
                  >
                    <X {...ICON} />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}
