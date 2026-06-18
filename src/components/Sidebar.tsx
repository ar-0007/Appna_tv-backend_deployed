"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PackageOpen,
  MonitorSmartphone,
  QrCode,
  LogOut,
} from "lucide-react";
import { signOut } from "@/app/login/actions";

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/versions", label: "App Versions", icon: PackageOpen },
  { href: "/devices", label: "Devices", icon: MonitorSmartphone },
  { href: "/activation", label: "Activation", icon: QrCode },
];

export default function Sidebar({ email }: { email?: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-coffee-border bg-coffee-surface">
      <div className="flex items-center gap-3 px-5 py-5">
        <Image src="/logo.png" alt="Apna TV" width={40} height={40} className="rounded-lg" />
        <div>
          <p className="font-bold leading-tight text-coffee-cream">Apna TV</p>
          <p className="text-xs text-coffee-muted">Control Panel</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-coffee-primary/15 text-coffee-primary"
                  : "text-coffee-muted hover:bg-coffee-card2 hover:text-coffee-cream"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-coffee-border p-3">
        {email && (
          <p className="mb-2 truncate px-3 text-xs text-coffee-muted" title={email}>
            {email}
          </p>
        )}
        <form action={signOut}>
          <button type="submit" className="btn-ghost w-full justify-start">
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
