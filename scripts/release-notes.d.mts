export interface ParsedReleaseTag {
  tag: string;
  version: string;
  major: number;
  minor: number;
  patch: number;
  prereleaseId: string | null;
  prerelease: boolean;
}

export interface CommitEntry {
  hash: string;
  shortHash: string;
  subject: string;
  body?: string;
}

export type ReleaseSectionId =
  | "breaking"
  | "feat"
  | "fix"
  | "a11y"
  | "perf"
  | "refactor"
  | "docs"
  | "maintenance"
  | "other";

export interface ParsedCommitEntry {
  hash: string;
  shortHash: string;
  type: string | null;
  scope: string | null;
  description: string;
  breaking: boolean;
  section: ReleaseSectionId;
}

export interface FormatReleaseNotesOptions {
  tag: string;
  previousTag: string | null;
  commits: readonly CommitEntry[];
  repoUrl?: string | null;
  tarballName?: string;
  sha256?: string;
}

export function parseReleaseTag(tag: string): ParsedReleaseTag;
export function compareSemVer(aTag: string, bTag: string): number;
export function findPreviousTag(tags: readonly string[], currentTag: string): string | null;
export function assertPackageVersionMatchesTag(
  packageVersion: string,
  tag: string,
): ParsedReleaseTag;
export function normalizeRepositoryUrl(rawUrl: string | undefined): string | null;
export function parseCommitEntry(entry: CommitEntry): ParsedCommitEntry;
export function formatReleaseNotes(options: FormatReleaseNotesOptions): string;
