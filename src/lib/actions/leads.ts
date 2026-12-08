"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { mutateDb, newId } from "@/lib/db/store";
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

  mutateDb((db) => {
    db.leads.unshift({
      id: newId("lead"),
      name,
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      source: String(formData.get("source") ?? "Website").trim() || "Website",
      stage,
      courseInterest: String(formData.get("courseInterest") ?? "").trim(),
      note: String(formData.get("note") ?? "").trim(),
      nextFollowUp: followUp ? new Date(followUp).toISOString() : null,
      createdAt: new Date().toISOString(),
    });
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function updateLeadStageAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  const stageRaw = String(formData.get("stage") ?? "") as LeadStage;
  if (!leadId || !STAGES.includes(stageRaw)) return;

  mutateDb((db) => {
    const lead = db.leads.find((l) => l.id === leadId);
    if (lead) lead.stage = stageRaw;
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function addLeadNoteAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!leadId || !note) return;

  mutateDb((db) => {
    const lead = db.leads.find((l) => l.id === leadId);
    if (!lead) return;
    const stamp = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
    lead.note = lead.note
      ? `${lead.note}\n${stamp}: ${note}`
      : `${stamp}: ${note}`;
  });

  revalidatePath("/admin/leads");
}

export async function deleteLeadAction(formData: FormData) {
  await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  mutateDb((db) => {
    db.leads = db.leads.filter((l) => l.id !== leadId);
  });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}
