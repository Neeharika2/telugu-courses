"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import type { LeadStage } from "@/lib/db/types";

const STAGES: LeadStage[] = [
  "new",
  "contacted",
  "interested",
  "payment_pending",
  "converted",
];

export async function addLeadAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const stageRaw = String(formData.get("stage") ?? "new") as LeadStage;
  const stage = STAGES.includes(stageRaw) ? stageRaw : "new";
  const followUp = String(formData.get("nextFollowUp") ?? "").trim();

  const followUpDate = followUp ? new Date(followUp) : null;
  const sql = db();
  await sql`insert into leads ${sql({
    id: newId("lead"),
    name,
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    source: String(formData.get("source") ?? "Website").trim() || "Website",
    stage,
    courseInterest: String(formData.get("courseInterest") ?? "").trim(),
    note: String(formData.get("note") ?? "").trim(),
    nextFollowUp:
      followUpDate && !Number.isNaN(followUpDate.getTime())
        ? followUpDate.toISOString()
        : null,
  })}`;

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function updateLeadStageAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  const stageRaw = String(formData.get("stage") ?? "") as LeadStage;
  if (!leadId || !STAGES.includes(stageRaw)) return;

  await db()`update leads set stage = ${stageRaw} where id = ${leadId}`;

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function addLeadNoteAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!leadId || !note) return;

  const stamp = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  const entry = `${stamp}: ${note}`;
  await db()`
    update leads set
      note = case when note = '' then ${entry} else note || chr(10) || ${entry} end
    where id = ${leadId}`;

  revalidatePath("/admin/leads");
}

export async function deleteLeadAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  await db()`delete from leads where id = ${leadId}`;
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}
