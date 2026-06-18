"use client";

import { useState, useTransition } from "react";
import { Power, ShieldOff } from "lucide-react";
import { activateDevice, revokeDevice } from "./actions";

type Device = {
  id: string;
  device_id: string;
  status: string;
  server_url: string | null;
  mac: string | null;
  app_version: number | null;
  model: string | null;
  last_seen: string | null;
};

const STATUS: Record<string, string> = {
  activated: "bg-ok/20 text-ok",
  pending: "bg-warn/20 text-warn",
  revoked: "bg-danger/20 text-danger",
};

export default function DeviceTable({ devices }: { devices: Device[] }) {
  const [editing, setEditing] = useState<Device | null>(null);
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-coffee-border text-left text-coffee-muted">
              <th className="px-4 py-3 font-medium">Device ID</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Portal / MAC</th>
              <th className="px-4 py-3 font-medium">Ver</th>
              <th className="px-4 py-3 font-medium">Last seen</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {devices.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-coffee-muted">
                  No devices yet. Boxes appear here on first boot.
                </td>
              </tr>
            )}
            {devices.map((d) => (
              <tr key={d.id} className="border-b border-coffee-border/50">
                <td className="px-4 py-3 font-mono text-xs text-coffee-cream">
                  {d.device_id.slice(0, 16)}…
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${STATUS[d.status] ?? ""}`}>{d.status}</span>
                </td>
                <td className="px-4 py-3 text-coffee-muted">
                  {d.server_url ? (
                    <>
                      <span className="text-coffee-cream">{d.server_url}</span>
                      <br />
                      <span className="font-mono text-xs">{d.mac}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3 text-coffee-muted">{d.app_version ?? "—"}</td>
                <td className="px-4 py-3 text-coffee-muted">
                  {d.last_seen ? new Date(d.last_seen).toLocaleString() : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => { setErr(null); setEditing(d); }}
                      className="btn-ghost px-2.5 py-1.5"
                      title="Activate / edit"
                    >
                      <Power size={15} />
                    </button>
                    {d.status !== "revoked" && (
                      <button
                        onClick={() => start(() => revokeDevice(d.id))}
                        className="btn-ghost px-2.5 py-1.5 text-danger"
                        title="Revoke (kill switch)"
                      >
                        <ShieldOff size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setEditing(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            action={(fd) =>
              start(async () => {
                const res = await activateDevice(fd);
                if (res?.error) setErr(res.error);
                else setEditing(null);
              })
            }
            className="card w-full max-w-md space-y-4"
          >
            <h3 className="font-semibold text-coffee-cream">Activate device</h3>
            <p className="break-all font-mono text-xs text-coffee-muted">{editing.device_id}</p>
            <input type="hidden" name="id" value={editing.id} />
            <div>
              <label className="mb-1 block text-sm text-coffee-muted">Server URL</label>
              <input name="server_url" defaultValue={editing.server_url ?? ""} className="input" placeholder="http://p1.airce.io" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-coffee-muted">MAC address</label>
              <input name="mac" defaultValue={editing.mac ?? ""} className="input" placeholder="00:1A:79:1C:30:88" />
            </div>
            {err && <p className="text-sm text-danger">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={pending} className="btn-primary">
                {pending ? "Saving…" : "Activate"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
