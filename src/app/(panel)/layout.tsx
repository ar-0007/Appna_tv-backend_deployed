import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { ADMIN_EMAIL, SESSION_COOKIE, SESSION_TOKEN } from "@/lib/auth";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = (await cookies()).get(SESSION_COOKIE)?.value === SESSION_TOKEN;
  if (!authed) redirect("/login");

  return (
    <div className="flex min-h-screen bg-coffee-bg">
      <Sidebar email={ADMIN_EMAIL} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
