import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// Polled by the app while it shows the QR. Once a reseller activates the
// device, this returns the portal URL + MAC and the app connects itself.
// GET /api/device/config?device_id=...
export async function GET(req: Request) {
  const device_id = new URL(req.url).searchParams.get("device_id")?.trim();
  if (!device_id) return NextResponse.json({ error: "device_id required" }, { status: 400 });

  const admin = createAdminClient();
  const { data } = await admin
    .from("devices")
    .select("status, server_url, mac")
    .eq("device_id", device_id)
    .maybeSingle();

  if (!data) return NextResponse.json({ status: "unknown" }, { status: 404 });

  // touch last_seen
  await admin
    .from("devices")
    .update({ last_seen: new Date().toISOString() })
    .eq("device_id", device_id);

  if (data.status === "activated") {
    return NextResponse.json({ status: "activated", server_url: data.server_url, mac: data.mac });
  }
  // revoked => kill switch; app should lock itself
  return NextResponse.json({ status: data.status });
}
