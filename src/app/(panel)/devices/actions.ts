"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";

export async function activateDevice(formData: FormData) {
  const supabase = createAdminClient();
  const id = String(formData.get("id"));
  const server_url = String(formData.get("server_url") || "").trim();
  const mac = String(formData.get("mac") || "").trim();
  if (!server_url || !mac) return { error: "Server URL and MAC are required" };

  const { error } = await supabase
    .from("devices")
    .update({
      server_url,
      mac,
      status: "activated",
      activated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/devices");
  revalidatePath("/activation");
  return { ok: true };
}

export async function revokeDevice(id: string) {
  const supabase = createAdminClient();
  await supabase.from("devices").update({ status: "revoked" }).eq("id", id);
  revalidatePath("/devices");
}
