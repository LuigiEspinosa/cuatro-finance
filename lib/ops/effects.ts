import { installEffects as install, type Effect } from "@/lib/db";

// AD-3: every post-write effect, in its fixed order: planning, import, review, alerts. Each joins
// with the story that builds it, and each process installs this one list at startup.
export const effects: readonly Effect[] = [];

export const installEffects = (): void => install(effects);
