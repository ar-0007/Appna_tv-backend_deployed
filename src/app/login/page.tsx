"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { signIn } from "./actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const res = await signIn(fd);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-coffee-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="Apna TV"
            width={96}
            height={96}
            className="mb-4 rounded-2xl shadow-glow"
          />
          <h1 className="text-2xl font-bold text-coffee-cream">Apna TV</h1>
          <p className="text-sm text-coffee-muted">Control Panel</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          <div>
            <label className="mb-1 block text-sm text-coffee-muted">Email</label>
            <input name="email" type="email" required className="input" placeholder="admin@apnatv.com" />
          </div>
          <div>
            <label className="mb-1 block text-sm text-coffee-muted">Password</label>
            <input name="password" type="password" required className="input" placeholder="••••••••" />
          </div>
          {error && (
            <p className="rounded-lg bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>
          )}
          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
