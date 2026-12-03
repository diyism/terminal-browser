import crypto from "node:crypto";

import { store } from "./client";

// why are we using raw sql here?
function getAppState(key: string): string | null {
  const row = store()
    .sqlite.prepare("SELECT value FROM app_state WHERE key = ?")
    .get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

function setAppState(key: string, value: string): void {
  store()
    .sqlite.prepare(
      "INSERT INTO app_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(key, value);
}

function lastUrlKey(profileDir?: string): string {
 if (!profileDir) return "last-url";
 const hash = crypto.createHash("sha256").update(profileDir).digest("hex").slice(0, 16);
 return "last-url:" + hash;
}

export function lastUrl(profileDir?: string): string | null {
 return getAppState(lastUrlKey(profileDir));
}

export function setLastUrl(url: string, profileDir?: string): void {
 setAppState(lastUrlKey(profileDir), url);
}

export function anonymousId(): string {
  const existing = getAppState("anonymous-id");
  if (existing) return existing;
  const id = crypto.randomUUID();
  setAppState("anonymous-id", id);
  return id;
}

export function lastSeenVersion(): string | null {
  return getAppState("last-seen-version");
}

export function setLastSeenVersion(version: string): void {
  setAppState("last-seen-version", version);
}

export function lastLaunchDay(): string | null {
  return getAppState("last-launch-day");
}

export function setLastLaunchDay(day: string): void {
  setAppState("last-launch-day", day);
}

export function lastActiveDay(): string | null {
  return getAppState("last-active-day");
}

export function setLastActiveDay(day: string): void {
  setAppState("last-active-day", day);
}
