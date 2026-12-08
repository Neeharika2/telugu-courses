"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { resetDb } from "@/lib/db/store";

export async function resetDemoDataAction() {
  await requireAdmin();
  resetDb();
  revalidatePath("/", "layout");
}
