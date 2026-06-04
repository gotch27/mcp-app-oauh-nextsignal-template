import type { WorkOSClaims } from "@/lib/workos-auth";

export function getUserId(ctx: { auth?: { user?: { userId?: unknown } } }) {
  const userId = ctx.auth?.user?.userId;

  if (typeof userId !== "string" || !userId) {
    throw new Error("Authenticated WorkOS user id is missing.");
  }

  return userId;
}

export function getClaims(ctx: { auth?: { payload?: unknown } }) {
  return ctx.auth?.payload as WorkOSClaims | undefined;
}

export function firstError(result: { errors?: { publicMessage?: string; message: string }[] }) {
  return result.errors?.[0]?.publicMessage ?? result.errors?.[0]?.message ?? "Process failed.";
}
