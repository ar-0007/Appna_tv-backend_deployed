import {
  MonitorSmartphone, CheckCircle2, Clock, PackageOpen,
  ShieldOff, Wifi, Layers, AlertTriangle,
} from "lucide-react";
import StatCard from "@/components/StatCard";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const STATUS_BADGE: Record<string, string> = {
  activated: "bg-ok/20 text-ok",
  pending: "bg-warn/20 text-warn",
  revoked: "bg-danger/20 text-danger",
};

export default async function OverviewPage() {
  const supabase = createAdminClient();
  const since5 = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const headCount = (mod: (q: any) => any) =>
    mod(supabase.from("devices").select("*", { count: "exact", head: true }));

  const [total, activated, pending, revoked, online, releases, latest, recent, versions] =
    await Promise.all([
      headCount((q) => q),
      headCount((q) => q.eq("status", "activated")),
      headCount((q) => q.eq("status", "pending")),
      headCount((q) => q.eq("status", "revoked")),
      headCount((q) => q.gte("last_seen", since5)),
      supabase.from("app_versions").select("*", { count: "exact", head: true }),
      supabase
        .from("app_versions")
        .select("version_code, version_name, force_update")
        .eq("is_published", true)
        .order("version_code", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("devices")
        .select("device_id, status, app_version, server_url, last_seen, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("app_versions")
        .select("version_code, version_name")
        .order("version_code", { ascending: false }),
    ]);

  const totalN = total.count ?? 0;
  const activatedN = activated.count ?? 0;
  const latestCode = latest.data?.version_code ?? 0;

  let outdated = 0;
  if (latestCode > 0) {
    const r = await supabase
      .from("devices")
      .select("*", { count: "exact", head: true })
      .lt("app_version", latestCode);
    outdated = r.count ?? 0;
  }

  const perVersion = await Promise.all(
    (versions.data ?? []).map(async (v) => {
      const r = await supabase
        .from("devices")
        .select("*", { count: "exact", head: true })
        .eq("app_version", v.version_code);
      return { ...v, count: r.count ?? 0 };
    })
  );
  const maxVer = Math.max(1, ...perVersion.map((p) => p.count));
  const activationRate = totalN > 0 ? Math.round((activatedN / totalN) * 100) : 0;
  const recentDevices = recent.data ?? [];

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-coffee-cream">Overview</h1>
      <p className="mb-6 text-sm text-coffee-muted">
        Live status of every Apna TV box and the current release.
      </p>

      {/* Primary stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total devices" value={totalN} icon={MonitorSmartphone} />
        <StatCard label="Online now" value={online.count ?? 0} icon={Wifi} accent="#5FBF8F" />
        <StatCard label="Activated" value={activatedN} icon={CheckCircle2} accent="#5FBF8F" />
        <StatCard label="Pending" value={pending.count ?? 0} icon={Clock} accent="#E0A458" />
      </div>

      {/* Secondary stats */}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revoked" value={revoked.count ?? 0} icon={ShieldOff} accent="#D9776A" />
        <StatCard label="Need update" value={outdated} icon={AlertTriangle} accent="#E0A458" />
        <StatCard label="Releases" value={releases.count ?? 0} icon={Layers} />
        <StatCard
          label="Latest version"
          value={latest.data?.version_name ?? "—"}
          icon={PackageOpen}
        />
      </div>

      {/* Activation rate */}
      <div className="mt-6 card">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-coffee-cream">Activation rate</h2>
          <span className="text-sm font-bold text-coffee-primary">{activationRate}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-coffee-bg">
          <div
            className="h-full rounded-full bg-coffee-primary transition-all"
            style={{ width: `${activationRate}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-coffee-muted">
          {activatedN} of {totalN} devices activated.
          {latest.data?.force_update ? " · Latest release is a forced update." : ""}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Devices by version */}
        <div className="card">
          <h2 className="mb-4 font-semibold text-coffee-cream">Devices by version</h2>
          {perVersion.length === 0 && (
            <p className="text-sm text-coffee-muted">No versions published yet.</p>
          )}
          <div className="space-y-3">
            {perVersion.map((v) => (
              <div key={v.version_code}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-coffee-cream">
                    {v.version_name}{" "}
                    <span className="text-xs text-coffee-muted">(code {v.version_code})</span>
                  </span>
                  <span className="text-coffee-muted">{v.count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-coffee-bg">
                  <div
                    className="h-full rounded-full bg-coffee-primary/70"
                    style={{ width: `${Math.round((v.count / maxVer) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent devices */}
        <div className="card">
          <h2 className="mb-4 font-semibold text-coffee-cream">Recent devices</h2>
          {recentDevices.length === 0 ? (
            <p className="text-sm text-coffee-muted">
              No devices yet. Boxes appear here on first boot.
            </p>
          ) : (
            <div className="space-y-2">
              {recentDevices.map((d) => (
                <div
                  key={d.device_id}
                  className="flex items-center justify-between rounded-lg border border-coffee-border bg-coffee-bg px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-coffee-cream">
                      {d.device_id.slice(0, 18)}…
                    </p>
                    <p className="text-xs text-coffee-muted">
                      {d.server_url ?? "not set"} · v{d.app_version ?? "—"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs text-coffee-muted">{timeAgo(d.last_seen)}</span>
                    <span className={`badge ${STATUS_BADGE[d.status] ?? ""}`}>{d.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {totalN === 0 && (
        <div className="mt-6 card">
          <h2 className="mb-2 font-semibold text-coffee-cream">Getting started</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-coffee-muted">
            <li>Run <code className="text-coffee-primary">supabase/schema.sql</code> in the Supabase SQL Editor (creates the tables).</li>
            <li>Publish your first signed APK under <b>App Versions</b>.</li>
            <li>Boxes register on first boot and populate these stats automatically.</li>
          </ol>
        </div>
      )}
    </div>
  );
}
