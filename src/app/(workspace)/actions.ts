"use server";

import { signOut } from "@/lib/auth";

export async function workspaceSignOut() {
  await signOut({ redirectTo: "/" });
}
