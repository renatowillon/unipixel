"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
};

export function UploadDropzone({ title, subtitle, accept, multiple = false, onFiles }: Props) {
  const [isOver, setIsOver] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: File[]) {
    if (!files.length) {
      return;
    }
    setFileNames(files.map((file) => file.name));
    onFiles(files);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        handleFiles(Array.from(event.dataTransfer.files));
      }}
      className={cn(
        "cursor-pointer rounded-2xl border border-dashed p-6 transition-all duration-200",
        isOver
          ? "border-[var(--primary)] bg-[var(--primary-soft)]"
          : "border-[var(--border-color)] bg-[var(--surface-secondary)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)]",
      )}
    >
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => handleFiles(Array.from(event.target.files ?? []))}
      />
      <div className="space-y-1 text-center">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
      </div>
      {fileNames.length ? (
        <div className="mt-4 space-y-1">
          {fileNames.slice(0, 3).map((name) => (
            <p key={name} className="truncate text-xs text-[var(--text-secondary)]">
              {name}
            </p>
          ))}
          {fileNames.length > 3 ? (
            <p className="text-xs text-[var(--text-secondary)]">+{fileNames.length - 3} arquivos</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
