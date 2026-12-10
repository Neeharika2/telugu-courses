import {
  Download,
  ExternalLink,
  FileArchive,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Presentation,
} from "lucide-react";
import type { LessonFile } from "@/lib/db/types";
import { formatBytes } from "@/lib/utils";

export function fileIcon(name: string) {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (["png", "jpg", "jpeg", "webp"].includes(ext)) return FileImage;
  if (["xls", "xlsx", "csv"].includes(ext)) return FileSpreadsheet;
  if (["ppt", "pptx"].includes(ext)) return Presentation;
  if (ext === "zip") return FileArchive;
  if (["py", "java", "c", "cpp", "js", "ts", "sql", "json", "ipynb"].includes(ext)) {
    return FileCode2;
  }
  return FileText;
}

function opensInBrowser(file: LessonFile) {
  return file.contentType === "application/pdf" || file.contentType.startsWith("image/");
}

/** Downloadable lesson files, shown as cards above the notes. */
export function LessonFiles({ files }: { files: LessonFile[] }) {
  if (files.length === 0) return null;
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2">
      {files.map((file) => {
        const Icon = fileIcon(file.name);
        const inline = opensInBrowser(file);
        const ext = file.name.split(".").pop()?.toUpperCase() ?? "";
        return (
          <li key={file.id}>
            <a
              href={`/api/lessons/${file.lessonId}/files/${file.id}`}
              target={inline ? "_blank" : undefined}
              rel={inline ? "noopener" : undefined}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white/80 p-3 transition hover:border-brand/40 hover:bg-white"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-dark">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">
                  {file.name}
                </span>
                <span className="block text-xs text-ink-faint">
                  {ext} · {formatBytes(file.sizeBytes)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-brand opacity-80 transition group-hover:opacity-100">
                {inline ? (
                  <>
                    Open <ExternalLink className="size-3.5" />
                  </>
                ) : (
                  <>
                    Download <Download className="size-3.5" />
                  </>
                )}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
