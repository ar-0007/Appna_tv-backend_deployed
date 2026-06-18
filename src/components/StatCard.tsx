import type { LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: string;
}) {
  return (
    <div className="card flex items-center gap-4">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ background: (accent ?? "#C0906F") + "22", color: accent ?? "#C0906F" }}
      >
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-coffee-cream">{value}</p>
        <p className="text-sm text-coffee-muted">{label}</p>
      </div>
    </div>
  );
}
