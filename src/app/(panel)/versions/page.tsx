import { createAdminClient } from "@/lib/supabase/server";
import VersionForm from "./VersionForm";

export const dynamic = "force-dynamic";

export default async function VersionsPage() {
  const supabase = createAdminClient();
  const { data: versions } = await supabase
    .from("app_versions")
    .select("*")
    .order("version_code", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-coffee-cream">App Versions</h1>
      <p className="mb-6 text-sm text-coffee-muted">
        Publish a build and every box gets an in-app “Update available”.
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <VersionForm />

        <div className="card">
          <h2 className="mb-3 font-semibold text-coffee-cream">Releases</h2>
          <div className="space-y-2">
            {(versions ?? []).length === 0 && (
              <p className="text-sm text-coffee-muted">No versions yet.</p>
            )}
            {versions?.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between rounded-lg border border-coffee-border bg-coffee-bg px-3 py-2.5"
              >
                <div>
                  <p className="font-semibold text-coffee-cream">
                    {v.version_name}{" "}
                    <span className="text-xs text-coffee-muted">(code {v.version_code})</span>
                  </p>
                  {v.changelog && (
                    <p className="line-clamp-1 text-xs text-coffee-muted">{v.changelog}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {v.force_update && <span className="badge bg-warn/20 text-warn">Force</span>}
                  <span
                    className={`badge ${
                      v.is_published ? "bg-ok/20 text-ok" : "bg-coffee-card2 text-coffee-muted"
                    }`}
                  >
                    {v.is_published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
