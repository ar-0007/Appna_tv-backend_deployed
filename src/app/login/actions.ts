"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkCreds, SESSION_COOKIE, SESSION_TOKEN } from "@/lib/auth";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  if (!checkCreds(email, password)) {
    return { error: "Invalid email or password" };
  }
  (await cookies()).set(SESSION_COOKIE, SESSION_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  redirect("/overview");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
