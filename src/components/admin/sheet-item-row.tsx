import Link from "next/link";
import { ArrowDown, ArrowUp, CheckCircle2, CircleDashed, ExternalLink, FileText, Trash2 } from "lucide-react";
import { VideoUploader } from "@/components/admin/video-uploader";
import { PriorityChip } from "@/components/sheet/priority-chip";
import { moveSheetItemAction, removeSheetVideoAction } from "@/lib/actions/sheet";
import { MAX_VIDEO_BYTES } from "@/lib/storage";
import { cn, formatClock } from "@/lib/utils";

/** One topic or problem in the admin sheet list: notes, video, order. */
export function SheetItemRow({
  id,
  label,
  title,
  sub,
  priority,
  hasNotes,
  hasVideo,
  videoDurationSec,
  publicHref,
  first,
  last,
  strong,
}: {
  id: string;
  label: string;
  title: string;
  sub?: string;
  priority: number;
  hasNotes: boolean;
  hasVideo: boolean;
  videoDurationSec: number;
  publicHref: string;
  first: boolean;
  last: boolean;
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid items-center gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_9.5rem_15rem_4.5rem]",
        strong && "bg-paper/70",
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "mt-0.5 grid h-6 min-w-9 shrink-0 place-items-center rounded-md px-1 font-mono text-[11px] font-bold",
            strong ? "bg-night text-white" : "bg-paper-deep text-ink-soft",
          )}
        >
          {label}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <Link href={`/admin/sheet/${id}`} className={cn("text-sm hover:text-brand", strong ? "font-bold" : "font-semibold")}>
              {title}
            </Link>
            <PriorityChip priority={priority} />
            <a href={publicHref} target="_blank" rel="noreferrer" className="text-ink-faint hover:text-brand" aria-label="Open public page">
              <ExternalLink className="size-3.5" />
            </a>
          </p>
          {sub ? <p className="mt-0.5 truncate text-xs text-ink-faint">{sub}</p> : null}
        </div>
      </div>

      {/* Notes */}
      <div className="flex items-center gap-2 pl-12 lg:pl-0">
        <span
          className={cn("inline-flex items-center gap-1 text-xs font-semibold", hasNotes ? "text-emerald-700" : "text-ink-faint")}
          title={hasNotes ? "Notes written" : "No notes yet"}
        >
          {hasNotes ? <CheckCircle2 className="size-3.5" /> : <CircleDashed className="size-3.5" />}
        </span>
        <Link
          href={`/admin/sheet/${id}#notes`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 text-xs font-semibold text-ink hover:bg-paper"
        >
          <FileText className="size-3.5" />
          {hasNotes ? "Edit notes" : "Add notes"}
        </Link>
      </div>

      {/* Video */}
      <div className="flex min-w-0 items-center gap-2 pl-12 lg:pl-0">
        {hasVideo ? (
          <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            {videoDurationSec > 0 ? formatClock(videoDurationSec) : "Video"}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <VideoUploader endpoint={`/api/admin/sheet/${id}/video`} hasVideo={hasVideo} maxBytes={MAX_VIDEO_BYTES} />
        </div>
        {hasVideo ? (
          <form action={removeSheetVideoAction}>
            <input type="hidden" name="id" value={id} />
            <button type="submit" className="grid size-7 place-items-center rounded-md text-ink-faint hover:bg-danger-soft hover:text-danger" aria-label="Remove video">
              <Trash2 className="size-3.5" />
            </button>
          </form>
        ) : null}
      </div>

      {/* Order */}
      <div className="flex items-center gap-1 pl-12 lg:justify-end lg:pl-0">
        {(["up", "down"] as const).map((direction) => (
          <form key={direction} action={moveSheetItemAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="direction" value={direction} />
            <button
              type="submit"
              disabled={direction === "up" ? first : last}
              className="grid size-7 place-items-center rounded-md text-ink-faint hover:bg-paper-deep hover:text-ink disabled:opacity-30"
              aria-label={direction === "up" ? "Move up" : "Move down"}
            >
              {direction === "up" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
