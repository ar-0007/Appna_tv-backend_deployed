"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";

export async function findByCode(code: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("devices")
    .select("id, device_id, status, server_url, mac, pairing_code")
    .eq("pairing_code", code.trim().toUpperCase())
    .maybeSingle();
  return data ?? null;
}

export async function activateByCode(formData: FormData) {
  const supabase = createAdminClient();
  const code = String(formData.get("code") || "").trim().toUpperCase();
  const server_url = String(formData.get("server_url") || "").trim();
  const mac = String(formData.get("mac") || "").trim();
  if (!code || !server_url || !mac) return { error: "All fields are required" };

  const { data, error } = await supabase
    .from("devices")
    .update({
      server_url,
      mac,
      status: "activated",
      activated_at: new Date().toISOString(),
    })
    .eq("pairing_code", code)
    .select("id")
    .maybeSingle();

  if (error) return { error: error.message };
  if (!data) return { error: "No device found for that code" };
  revalidatePath("/devices");
  return { ok: true };
}
