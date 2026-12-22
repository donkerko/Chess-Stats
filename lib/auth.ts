import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "editor";
const passcode = () => process.env.TOURNAMENT_PASSCODE || "";
const token = () => createHmac("sha256", passcode()).update("tournament-editor").digest("hex");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const editingEnabled = () => passcode() !== "";

export async function canEdit() {
  return editingEnabled() && same((await cookies()).get(COOKIE)?.value ?? "", token());
}

// Slows down guessing: 10 wrong passcodes lock unlocking for 10 minutes.
let failures: number[] = [];

export async function unlock(input: string): Promise<string | null> {
  failures = failures.filter((time) => Date.now() - time < 10 * 60_000);
  if (failures.length >= 10) return "Too many attempts. Try again in a few minutes.";
  if (!editingEnabled() || !same(input, passcode())) {
    failures.push(Date.now());
    return "Wrong passcode.";
  }
  (await cookies()).set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
  return null;
}
