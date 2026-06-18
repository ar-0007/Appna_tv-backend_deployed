import { createAdminClient } from "@/lib/supabase/server";
import DeviceTable from "./DeviceTable";

export const dynamic = "force-dynamic";

export default async function DevicesPage() {
  const supabase = createAdminClient();
  const { data: devices } = await supabase
    .from("devices")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-coffee-cream">Devices</h1>
      <p className="mb-6 text-sm text-coffee-muted">
        Every installed box. Activate (set portal + MAC) or revoke (remote kill switch).
      </p>
      <DeviceTable devices={devices ?? []} />
    </div>
  );
}
