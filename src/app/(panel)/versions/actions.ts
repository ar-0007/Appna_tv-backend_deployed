"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";

export async function createVersion(formData: FormData) {
  const supabase = createAdminClient();
  const payload = {
    version_code: Number(formData.get("version_code")),
    version_name: String(formData.get("version_name") || "").trim(),
    apk_url: String(formData.get("apk_url") || "").trim(),
    changelog: String(formData.get("changelog") || "").trim() || null,
    force_update: formData.get("force_update") === "on",
    is_published: formData.get("is_published") === "on",
  };
  const { error } = await supabase.from("app_versions").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/versions");
  return { ok: true };
}

export async function togglePublish(id: string, publish: boolean) {
  const supabase = createAdminClient();
  await supabase.from("app_versions").update({ is_published: publish }).eq("id", id);
  revalidatePath("/versions");
}

export async function deleteVersion(id: string) {
  const supabase = createAdminClient();
  await supabase.from("app_versions").delete().eq("id", id);
  revalidatePath("/versions");
}
