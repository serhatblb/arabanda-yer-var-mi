import type { Profile } from "./types";
import { AVATAR_COLORS } from "./options";

const KEY = "aydvm.profile.v1";

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const second = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? "";
  return (first + second).toLocaleUpperCase("tr-TR");
}

function colorFor(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Profile>;
    if (!p.id || !p.name) return null;
    return {
      id: p.id,
      name: p.name,
      initials: p.initials || initialsOf(p.name),
      color: p.color || colorFor(p.id),
      role: p.role ?? "",
    };
  } catch {
    return null;
  }
}

export function saveProfile(name: string, role: string, prev: Profile | null): Profile {
  const id = prev?.id ?? newId();
  const profile: Profile = {
    id,
    name: name.trim(),
    initials: initialsOf(name),
    color: prev?.color ?? colorFor(id),
    role: role.trim(),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Gizli sekmede localStorage olmayabilir; uygulama yine çalışır, sadece hatırlamaz.
  }
  return profile;
}
