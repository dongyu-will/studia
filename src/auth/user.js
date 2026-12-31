export const DEFAULT_AUTH_BASE_PATH = "/api/v1/auth";

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readTrimmedString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function parseAuthUser(raw, options) {
  if (!isRecord(raw)) return null;
  const id = readTrimmedString(raw.id);
  const username = readTrimmedString(raw.username);
  if (!id || !username) return null;

  const rawNickname = readTrimmedString(raw.nickname);
  if (options?.requireNickname && !rawNickname) return null;
  const nickname = rawNickname || username;

  const role = raw.role === "admin" || raw.role === "user" ? raw.role : options?.defaultRole;
  const aiCredits =
    typeof raw.aiCredits === "number" && Number.isFinite(raw.aiCredits) ? raw.aiCredits : undefined;
  const providers =
    Array.isArray(raw.providers) && raw.providers.every((item) => typeof item === "string")
      ? [...raw.providers]
      : undefined;
  const createdAt = readTrimmedString(raw.createdAt) || undefined;

  return {
    id,
    username,
    nickname,
    ...(role ? { role } : {}),
    ...(aiCredits !== undefined ? { aiCredits } : {}),
    ...(providers ? { providers } : {}),
    ...(createdAt ? { createdAt } : {}),
  };
}
