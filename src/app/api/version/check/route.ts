import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// Called by the app at startup (in the background).
// GET /api/version/check?version_code=13[&device_id=...]
// Returns the latest published version if it is newer than the app's.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const current = Number(url.searchParams.get("version_code") ?? "0");
  const device_id = url.searchParams.get("device_id")?.trim();

  const admin = createAdminClient();

  if (device_id) {
    await admin
      .from("devices")
      .update({ app_version: current, last_seen: new Date().toISOString() })
      .eq("device_id", device_id);
  }

  const { data: latest } = await admin
    .from("app_versions")
    .select("version_code, version_name, apk_url, apk_size, changelog, force_update")
    .eq("is_published", true)
    .order("version_code", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest || latest.version_code <= current) {
    return NextResponse.json({ update_available: false });
  }

  return NextResponse.json({
    update_available: true,
    version_code: latest.version_code,
    version_name: latest.version_name,
    apk_url: latest.apk_url,
    apk_size: latest.apk_size,
    changelog: latest.changelog,
    force_update: latest.force_update,
  });
}
