export declare const DEFAULT_AUTH_BASE_PATH = "/api/v1/auth";

export interface ParsedAuthUser {
  id: string;
  username: string;
  nickname: string;
  role?: "user" | "admin";
  aiCredits?: number;
  providers?: string[];
  createdAt?: string;
}

export interface ParseAuthUserOptions {
  requireNickname?: boolean;
  defaultRole?: "user" | "admin";
}

export declare function parseAuthUser(
  raw: unknown,
  options?: ParseAuthUserOptions,
): ParsedAuthUser | null;
