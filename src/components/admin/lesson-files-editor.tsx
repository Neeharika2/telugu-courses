"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Paperclip, Trash2 } from "lucide-react";
import { fileIcon } from "@/components/learn/lesson-files";
import { deleteLessonFileAction } from "@/lib/actions/courses";
import type { LessonFile } from "@/lib/db/types";
import { postJson, putFile } from "@/lib/upload-client";
import { formatBytes } from "@/lib/utils";

/** Admin list of a lesson's files, with upload and remove. */
export function LessonFilesEditor({
  lessonId,
  files,
  accept,
  maxBytes,
}: {
  lessonId: string;
  files: LessonFile[];
  /** Allowed extensions, e.g. [".pdf", ".zip"]. */
  accept: string[];
  maxBytes: number;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<{ name: string; percent: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadAll = async (list: FileList) => {
    setError(null);
    for (const file of Array.from(list)) {
      if (file.size > maxBytes) {
        setError(`${file.name} is ${formatBytes(file.size)}; the limit is ${formatBytes(maxBytes)}.`);
        continue;
      }
      try {
        setBusy({ name: file.name, percent: 0 });
        const upload = await postJson<{ key: string; uploadUrl: string; contentType: string }>(
          `/api/admin/lessons/${lessonId}/files`,
          { fileName: file.name, sizeBytes: file.size },
        );
        await putFile(upload.uploadUrl, file, upload.contentType, (loaded, total) =>
          setBusy({ name: file.name, percent: Math.round((loaded / Math.max(total, 1)) * 100) }),
        );
        await postJson(`/api/admin/lessons/${lessonId}/files/complete`, {
          key: upload.key,
          fileName: file.name,
        });
      } catch (err) {
        setError(`${file.name}: ${(err as Error).message}`);
      }
    }
    setBusy(null);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  };

  return (
    <div>
      {files.length > 0 ? (
        <ul className="mb-3 divide-y divide-line/70 overflow-hidden rounded-xl border border-line bg-white/70">
          {files.map((file) => {
            const Icon = fileIcon(file.name);
            return (
              <li key={file.id} className="flex items-center gap-3 px-3 py-2">
                <Icon className="size-4 shrink-0 text-brand" />
                <a
                  href={`/api/lessons/${lessonId}/files/${file.id}`}
                  target="_blank"
                  rel="noopener"
                  className="min-w-0 flex-1 truncate text-xs text-ink hover:underline"
                >
                  {file.name}
                </a>
                <span className="text-[11px] text-ink-faint">{formatBytes(file.sizeBytes)}</span>
                <form
                  action={deleteLessonFileAction}
                  onSubmit={(event) => {
                    if (!window.confirm(`Remove ${file.name}?`)) event.preventDefault();
                  }}
                >
                  <input type="hidden" name="fileId" value={file.id} />
                  <button
                    type="submit"
                    aria-label={`Remove ${file.name}`}
                    className="grid size-7 place-items-center rounded-lg text-ink-faint transition hover:bg-paper-deep hover:text-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept.join(",")}
          className="hidden"
          onChange={(event) => event.target.files?.length && uploadAll(event.target.files)}
        />
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-white/70 px-3 text-xs font-medium text-ink transition hover:bg-white disabled:opacity-60"
        >
          {busy ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> {busy.percent}% · {busy.name}
            </>
          ) : (
            <>
              <Paperclip className="size-3.5" /> Add files
            </>
          )}
        </button>
        <span className="text-[11px] text-ink-faint">
          PDF, slides, docs, images, code or ZIP · up to {formatBytes(maxBytes)} each
        </span>
      </div>
      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
