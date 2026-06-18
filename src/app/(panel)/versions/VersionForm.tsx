"use client";

import { useState, useTransition } from "react";
import { UploadCloud } from "lucide-react";
import { createVersion } from "./actions";

export default function VersionForm() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <form
      action={(fd) =>
        start(async () => {
          const res = await createVersion(fd);
          setMsg(res?.error ? `Error: ${res.error}` : "Published ✓");
        })
      }
      className="card space-y-4"
    >
      <h2 className="flex items-center gap-2 font-semibold text-coffee-cream">
        <UploadCloud size={18} className="text-coffee-primary" /> Publish a new version
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm text-coffee-muted">Version code *</label>
          <input name="version_code" type="number" required className="input" placeholder="14" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-coffee-muted">Version name *</label>
          <input name="version_name" required className="input" placeholder="1.4.0" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-coffee-muted">APK URL *</label>
        <input name="apk_url" required className="input" placeholder="https://cdn.example.com/apnatv-1.4.0.apk" />
        <p className="mt-1 text-xs text-coffee-muted">
          Must be the signed release APK (same keystore). Host on a CDN (Cloudflare R2) for scale.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm text-coffee-muted">Changelog</label>
        <textarea name="changelog" rows={3} className="input" placeholder="• Fixed playback&#10;• New layout" />
      </div>

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-coffee-cream">
          <input name="is_published" type="checkbox" defaultChecked /> Publish now
        </label>
        <label className="flex items-center gap-2 text-sm text-coffee-cream">
          <input name="force_update" type="checkbox" /> Force update (mandatory)
        </label>
      </div>

      {msg && <p className="text-sm text-coffee-primary">{msg}</p>}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Saving…" : "Publish version"}
      </button>
    </form>
  );
}
