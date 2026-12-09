"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

const ACCEPT = "video/mp4,video/webm,video/ogg";

function readDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    const done = (value: number) => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(value) ? value : 0);
    };
    video.onloadedmetadata = () => done(video.duration);
    video.onerror = () => done(0);
    video.src = url;
  });
}

export function VideoUploader({
  lessonId,
  hasVideo,
  maxBytes,
}: {
  lessonId: string;
  hasVideo: boolean;
  maxBytes: number;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "preparing"; name: string }
    | { kind: "uploading"; name: string; loaded: number; total: number }
    | { kind: "done" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  const start = async (file: File) => {
    if (!ACCEPT.split(",").includes(file.type)) {
      setState({
        kind: "error",
        message: "Choose an MP4 (H.264/AAC) or WebM file.",
      });
      return;
    }
    if (file.size > maxBytes) {
      setState({
        kind: "error",
        message: `File is ${formatBytes(file.size)}; the limit is ${formatBytes(maxBytes)}.`,
      });
      return;
    }

    setState({ kind: "preparing", name: file.name });
    const duration = await readDuration(file);

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;
    xhr.open("PUT", `/api/admin/lessons/${lessonId}/video`);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    xhr.setRequestHeader("X-Video-Duration", String(duration));

    xhr.upload.onprogress = (event) => {
      setState({
        kind: "uploading",
        name: file.name,
        loaded: event.loaded,
        total: event.lengthComputable ? event.total : file.size,
      });
    };
    xhr.onload = () => {
      xhrRef.current = null;
      if (xhr.status >= 200 && xhr.status < 300) {
        setState({ kind: "done" });
        router.refresh();
        window.setTimeout(() => setState({ kind: "idle" }), 2500);
      } else {
        let message = `Upload failed (${xhr.status}).`;
        try {
          message = JSON.parse(xhr.responseText).error ?? message;
        } catch {
          // keep default
        }
        setState({ kind: "error", message });
      }
    };
    xhr.onerror = () => {
      xhrRef.current = null;
      setState({ kind: "error", message: "Network error. Please try again." });
    };
    xhr.onabort = () => {
      xhrRef.current = null;
      setState({ kind: "idle" });
    };

    setState({ kind: "uploading", name: file.name, loaded: 0, total: file.size });
    xhr.send(file);
  };

  const busy = state.kind === "preparing" || state.kind === "uploading";

  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);
  const percent =
    state.kind === "uploading" && state.total > 0
      ? Math.round((state.loaded / state.total) * 100)
      : 0;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void start(file);
        }}
      />

      {busy ? (
        <div className="flex items-center gap-2">
          <Loader2 className="size-3.5 shrink-0 animate-spin text-brand" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-ink-soft">
              <span className="truncate">
                {state.kind === "preparing" ? "Reading" : "Uploading"} {state.name}
              </span>
              {state.kind === "uploading" ? (
                <span className="shrink-0">
                  {percent}% · {formatBytes(state.loaded)} / {formatBytes(state.total)}
                </span>
              ) : null}
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-deep">
              <div
                className="h-full rounded-full bg-brand transition-[width]"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => xhrRef.current?.abort()}
            aria-label="Cancel upload"
            className="shrink-0 text-ink-faint transition hover:text-danger"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition",
              hasVideo
                ? "border border-line-strong bg-white/70 text-ink hover:bg-paper-deep"
                : "bg-brand text-paper hover:bg-brand-dark",
            )}
          >
            <Upload className="size-3.5" />
            {hasVideo ? "Replace video" : "Upload video"}
          </button>
          {state.kind === "done" ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-brand">
              <CheckCircle2 className="size-3.5" /> Uploaded
            </span>
          ) : null}
        </div>
      )}

      {state.kind === "error" ? (
        <p className="text-[11px] text-danger">{state.message}</p>
      ) : null}
    </div>
  );
}
