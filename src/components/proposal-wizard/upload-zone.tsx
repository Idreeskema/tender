"use client";

import { useId, useState, type DragEvent, type ReactNode } from "react";
import { FileText, Upload, X } from "lucide-react";
import { Button, ICON, ICON_14 } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatBytes } from "./data";
import type { UploadedFile } from "./state";

const MAX_BYTES = 25 * 1024 * 1024;
const OK_EXT = ["pdf", "doc", "docx"];

function validate(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!OK_EXT.includes(ext)) return `${file.name} is not a Word or PDF file. Upload a .pdf, .doc, or .docx.`;
  if (file.size > MAX_BYTES) return `${file.name} is ${formatBytes(file.size)}. The limit is 25 MB per file.`;
  return null;
}

export function FileRow({ name, size, meta, actions }: { name: string; size?: number; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center gap-3 rounded-[16px] bg-bg px-3.5 py-2">
      <FileText {...ICON} className="shrink-0 text-text-2" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="type-body-s truncate text-text-1">{name}</p>
        {(size !== undefined || meta) && (
          <p className="type-caption text-text-3">
            {size !== undefined && <span className="type-num-s">{formatBytes(size)}</span>}
            {size !== undefined && meta ? " · " : ""}
            {meta}
          </p>
        )}
      </div>
      {actions}
    </div>
  );
}

/**
 * Drag and drop or click to upload. Client state only: the file bytes are never read, only name and size.
 * The real input is visually hidden but stays in the tab order, so the zone is keyboard operable.
 */
export function UploadZone({
  files,
  onChange,
  title = "Drag and drop here or click to upload",
}: {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  title?: string;
}) {
  const uid = useId();
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  function accept(list: FileList | File[]) {
    const good: UploadedFile[] = [];
    const bad: string[] = [];
    for (const f of Array.from(list)) {
      const problem = validate(f);
      if (problem) bad.push(problem);
      else good.push({ id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2, 7)}`, name: f.name, size: f.size });
    }
    setErrors(bad);
    if (good.length) onChange([...files, ...good]);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setOver(false);
    if (e.dataTransfer.files.length) accept(e.dataTransfer.files);
  }

  return (
    <div>
      <label
        htmlFor={uid}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-[16px] border border-dashed px-4 py-4 transition-colors duration-[120ms]",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
          over ? "border-accent-solid bg-accent-tint" : "border-border-strong bg-surface-2 hover:border-text-3",
        )}
      >
        <Upload {...ICON} className="shrink-0 text-text-2" aria-hidden="true" />
        <span className="min-w-0">
          <span className="type-body-s block text-text-1">{title}</span>
          <span className="type-caption block text-text-3">Word or PDF, up to 25 MB each</span>
        </span>
        <input
          id={uid}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only-ui"
          onChange={(e) => {
            if (e.target.files?.length) accept(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 flex flex-col gap-1">
          {errors.map((m) => (
            <li key={m} className="type-caption text-danger">
              {m}
            </li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Uploaded files">
          {files.map((f) => (
            <li key={f.id}>
              <FileRow
                name={f.name}
                size={f.size}
                actions={
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={`Remove ${f.name}`}
                    onClick={() => onChange(files.filter((x) => x.id !== f.id))}
                  >
                    <X {...ICON_14} />
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
