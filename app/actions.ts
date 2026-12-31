"use server";

import { refresh } from "next/cache";
import { refreshData } from "@/lib/sync";

// Open to everyone on purpose: it only reads public data, and lib/sync limits how often.
export async function refreshAction(manual: boolean) {
  await refreshData(manual === true);
  refresh();
}
