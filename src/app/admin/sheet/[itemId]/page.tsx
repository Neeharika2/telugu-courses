import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { NotesEditor } from "@/components/admin/notes-editor";
import { VideoUploader } from "@/components/admin/video-uploader";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input, Label, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteSheetItemAction, removeSheetVideoAction, saveSheetItemAction } from "@/lib/actions/sheet";
import { requireAdmin } from "@/lib/auth";
import { getSheetItem, sheetItemHref } from "@/lib/sheet";
import { MAX_VIDEO_BYTES } from "@/lib/storage";
import { formatBytes, formatClock, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Edit sheet item" };

export default async function AdminSheetItemPage({ params, searchParams }: PageProps<"/admin/sheet/[itemId]">) {
  await requireAdmin();
  const { itemId } = await params;
  const query = await searchParams;
  const item = await getSheetItem(itemId);
  if (!item) notFound();
  const isTopic = item.kind === "topic";
  const publicHref = isTopic ? sheetItemHref(item.slug) : sheetItemHref(item.topicSlug, item.slug);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/sheet" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" /> DSA sheet
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              {item.stepTitle} · {isTopic ? "Topic" : item.topicTitle}
            </p>
            <h1 className="mt-2 font-display text-3xl tracking-tight">{item.title}</h1>
          </div>
          <a href={publicHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            Open public page <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      {query.saved ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">Saved. The public page is updated.</p>
      ) : null}
      {query.error === "title" ? (
        <p className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-2.5 text-sm text-danger">A title is required.</p>
      ) : null}

      {/* Video */}
      <section className="rounded-card border border-line bg-white p-5">
        <h2 className="font-bold">Video</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Shown above the notes to signed-in students. MP4 (H.264/AAC) or WebM, up to {formatBytes(MAX_VIDEO_BYTES)}.
        </p>
        {item.hasVideo ? (
          <p className="mt-3 text-sm">
            <b className="font-semibold">{item.videoName}</b>
            <span className="text-ink-soft">
              {" "}· {item.videoSize ? formatBytes(item.videoSize) : ""}
              {item.videoDurationSec > 0 ? ` · ${formatClock(item.videoDurationSec)}` : ""} · uploaded {formatDate(item.videoUploadedAt)}
            </span>
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="min-w-64 max-w-md flex-1">
            <VideoUploader endpoint={`/api/admin/sheet/${item.id}/video`} hasVideo={item.hasVideo} maxBytes={MAX_VIDEO_BYTES} />
          </div>
          {item.hasVideo ? (
            <form action={removeSheetVideoAction}>
              <input type="hidden" name="id" value={item.id} />
              <ConfirmButton message="Remove this video?" className="text-sm font-semibold text-danger hover:underline">
                Remove video
              </ConfirmButton>
            </form>
          ) : null}
        </div>
      </section>

      {/* Details + notes */}
      <form action={saveSheetItemAction} className="flex flex-col gap-6">
        <input type="hidden" name="id" value={item.id} />
        <section className="grid gap-4 rounded-card border border-line bg-white p-5 md:grid-cols-2">
          <h2 className="font-bold md:col-span-2">Details</h2>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" defaultValue={item.title} required maxLength={200} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slug">URL slug</Label>
            <Input id="slug" name="slug" defaultValue={item.slug} maxLength={120} />
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="summary">{isTopic ? "Summary (shown on the sheet)" : "What it practises"}</Label>
            <Input id="summary" name="summary" defaultValue={item.summary} maxLength={400} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="priority">Priority</Label>
            <Select id="priority" name="priority" defaultValue={String(item.priority)}>
              <option value="3">Must do</option>
              <option value="2">Important</option>
              <option value="1">Practice</option>
            </Select>
          </div>
          {!isTopic ? (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select id="difficulty" name="difficulty" defaultValue={item.difficulty}>
                  <option value="">None (basics)</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="source">Source</Label>
                <Input id="source" name="source" defaultValue={item.source} maxLength={60} placeholder="e.g. LC 412" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="practiceUrl">Practice link (https)</Label>
                <Input id="practiceUrl" name="practiceUrl" type="url" defaultValue={item.practiceUrl} maxLength={500} placeholder="https://leetcode.com/problems/…" />
              </div>
            </>
          ) : null}
        </section>

        <section id="notes" className="scroll-mt-6 rounded-card border border-line bg-white p-5">
          <div className="mb-4">
            <h2 className="font-bold">Notes</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Markdown. Use <code>## Headings</code> (they make the &quot;On this page&quot; menu), callouts such as{" "}
              <code>&gt; [!TIP]</code>, and visual blocks: <code>```trace</code>, <code>```flow</code>, <code>```loop</code>,{" "}
              <code>```boxes</code>, <code>```quiz</code>, <code>```code</code>.
              {item.notesUpdatedAt ? ` Last changed ${formatDate(item.notesUpdatedAt)}.` : ""}
            </p>
          </div>
          <NotesEditor name="notes" defaultValue={item.notes} maxLength={200_000} />
        </section>

        <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-3 border-t border-line bg-paper/95 px-1 py-3 backdrop-blur">
          <Link href="/admin/sheet" className="text-sm font-semibold text-ink-soft hover:text-ink">Cancel</Link>
          <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
        </div>
      </form>

      <form action={deleteSheetItemAction} className="rounded-card border border-danger/20 bg-white p-5">
        <input type="hidden" name="id" value={item.id} />
        <h2 className="font-bold text-danger">Delete</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {isTopic ? "Deletes this topic, all its problems, their notes, videos and student ticks." : "Deletes this problem, its notes, video and student ticks."}
        </p>
        <ConfirmButton
          message={`Delete "${item.title}" for good?`}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-danger/30 px-3 py-2 text-sm font-semibold text-danger hover:bg-danger-soft"
        >
          <Trash2 className="size-4" /> Delete {isTopic ? "topic" : "problem"}
        </ConfirmButton>
      </form>
    </div>
  );
}
