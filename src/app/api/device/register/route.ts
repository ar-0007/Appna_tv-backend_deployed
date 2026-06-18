import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { genPairingCode } from "@/lib/codes";

// Called by the app on first boot / setup screen.
// Body: { device_id, model?, sig_sha256?, app_version? }
// Returns: { pairing_code, status }
export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const device_id = String(body.device_id || "").trim();
  if (!device_id) return NextResponse.json({ error: "device_id required" }, { status: 400 });

  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("devices")
    .select("id, status, pairing_code")
    .eq("device_id", device_id)
    .maybeSingle();

  // Already activated -> no new code, app should call /config
  if (existing?.status === "activated") {
    return NextResponse.json({ status: "activated", pairing_code: existing.pairing_code });
  }

  const pairing_code = existing?.pairing_code ?? genPairingCode();

  const { error } = await admin.from("devices").upsert(
    {
      device_id,
      pairing_code,
      status: existing?.status ?? "pending",
      model: body.model ?? null,
      sig_sha256: body.sig_sha256 ?? null,
      app_version: body.app_version ?? null,
      last_seen: new Date().toISOString(),
    },
    { onConflict: "device_id" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ status: "pending", pairing_code });
}
