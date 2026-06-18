"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { Search, CheckCircle2 } from "lucide-react";
import { findByCode, activateByCode } from "./actions";

export default function ActivationFlow() {
  const initial = useSearchParams().get("code") ?? "";
  const [code, setCode] = useState(initial.toUpperCase());
  const [device, setDevice] = useState<any>(null);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function lookup() {
    setErr(null);
    setDone(false);
    start(async () => {
      const d = await findByCode(code);
      if (!d) setErr("No device found for that code.");
      setDevice(d);
    });
  }

  return (
    <div className="card max-w-lg space-y-5">
      <div>
        <label className="mb-1 block text-sm text-coffee-muted">Pairing code (from the box / QR)</label>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="input font-mono tracking-widest"
            placeholder="ABC123"
          />
          <button onClick={lookup} disabled={pending || !code} className="btn-primary shrink-0">
            <Search size={16} /> Find
          </button>
        </div>
      </div>

      {err && <p className="text-sm text-danger">{err}</p>}

      {done && (
        <div className="flex items-center gap-2 rounded-lg bg-ok/15 px-3 py-3 text-ok">
          <CheckCircle2 size={18} /> Activated — the box will connect automatically.
        </div>
      )}

      {device && !done && (
        <form
          action={(fd) =>
            start(async () => {
              const res = await activateByCode(fd);
              if (res?.error) setErr(res.error);
              else { setDone(true); setDevice(null); }
            })
          }
          className="space-y-4 border-t border-coffee-border pt-4"
        >
          <p className="text-sm text-coffee-muted">
            Device <span className="font-mono text-coffee-cream">{device.device_id.slice(0, 18)}…</span>{" "}
            <span className="badge bg-warn/20 text-warn">{device.status}</span>
          </p>
          <input type="hidden" name="code" value={code} />
          <div>
            <label className="mb-1 block text-sm text-coffee-muted">Server URL</label>
            <input name="server_url" defaultValue={device.server_url ?? ""} className="input" placeholder="http://p1.airce.io" />
          </div>
          <div>
            <label className="mb-1 block text-sm text-coffee-muted">MAC address</label>
            <input name="mac" defaultValue={device.mac ?? ""} className="input" placeholder="00:1A:79:1C:30:88" />
          </div>
          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? "Activating…" : "Activate & connect box"}
          </button>
        </form>
      )}
    </div>
  );
}
