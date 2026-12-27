import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SEMVER_TAG_RE =
  /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?$/;

const CONVENTIONAL_HEADER_RE = /^([a-zA-Z0-9_-]+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
const BREAKING_BODY_RE = /(?:^|\n)BREAKING[ -]CHANGE:\s*/i;
const NUMERIC_IDENT_RE = /^(0|[1-9]\d*)$/;

const SECTION_DEFS = [
  { id: "breaking", title: "Breaking Changes" },
  { id: "feat", title: "Features" },
  { id: "fix", title: "Bug Fixes" },
  { id: "a11y", title: "Accessibility" },
  { id: "perf", title: "Performance" },
  { id: "refactor", title: "Refactoring" },
  { id: "docs", title: "Documentation" },
  { id: "maintenance", title: "Maintenance" },
  { id: "other", title: "Other Changes" },
];

const TYPE_TO_SECTION = new Map([
  ["feat", "feat"],
  ["fix", "fix"],
  ["a11y", "a11y"],
  ["perf", "perf"],
  ["refactor", "refactor"],
  ["docs", "docs"],
  ["chore", "maintenance"],
  ["ci", "maintenance"],
  ["build", "maintenance"],
  ["style", "maintenance"],
  ["test", "maintenance"],
  ["revert", "maintenance"],
]);

/**
 * Parse and validate a strict SemVer release tag (e.g. `v0.3.2` or `v1.0.0-beta.1`).
 */
export function parseReleaseTag(tag) {
  if (typeof tag !== "string") {
    throw new Error(`Invalid release tag: expected a string, received ${typeof tag}`);
  }
  const match = SEMVER_TAG_RE.exec(tag);
  if (!match) {
    throw new Error(
      `Invalid SemVer release tag "${tag}". Expected format "vX.Y.Z" or "vX.Y.Z-prerelease".`,
    );
  }

  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const prereleaseId = match[4] ?? null;
  const prerelease = prereleaseId !== null;
  const version = prerelease
    ? `${major}.${minor}.${patch}-${prereleaseId}`
    : `${major}.${minor}.${patch}`;

  return { tag, version, major, minor, patch, prereleaseId, prerelease };
}

function comparePrereleaseIdentifiers(aId, bId) {
  const aParts = aId.split(".");
  const bParts = bId.split(".");
  const len = Math.max(aParts.length, bParts.length);

  for (let i = 0; i < len; i += 1) {
    const aPart = aParts[i];
    const bPart = bParts[i];
    if (aPart === undefined) return -1;
    if (bPart === undefined) return 1;
    if (aPart === bPart) continue;

    const aNum = NUMERIC_IDENT_RE.test(aPart);
    const bNum = NUMERIC_IDENT_RE.test(bPart);
    if (aNum && bNum) {
      return Number(aPart) - Number(bPart);
    }
    if (aNum) return -1;
    if (bNum) return 1;
    return aPart < bPart ? -1 : 1;
  }
  return 0;
}

/**
 * Compare two SemVer release tags following SemVer 2.0.0 precedence rules.
 */
export function compareSemVer(aTag, bTag) {
  const a = parseReleaseTag(aTag);
  const b = parseReleaseTag(bTag);

  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;

  if (a.prereleaseId === b.prereleaseId) return 0;
  if (a.prereleaseId === null) return 1;
  if (b.prereleaseId === null) return -1;

  return comparePrereleaseIdentifiers(a.prereleaseId, b.prereleaseId);
}

/**
 * Select the closest preceding SemVer tag relative to `currentTag`.
 * Stable releases ignore prerelease tags so notes cover everything since the prior stable release.
 */
export function findPreviousTag(tags, currentTag) {
  const current = parseReleaseTag(currentTag);
  const candidates = [];

  for (const rawTag of tags) {
    if (rawTag === current.tag) continue;
    let parsed;
    try {
      parsed = parseReleaseTag(rawTag);
    } catch {
      continue;
    }
    if (!current.prerelease && parsed.prerelease) continue;
    if (compareSemVer(parsed.tag, current.tag) < 0) {
      candidates.push(parsed.tag);
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => compareSemVer(b, a));
  return candidates[0];
}

/**
 * Verify that `package.json`'s version matches the SemVer release tag.
 */
export function assertPackageVersionMatchesTag(packageVersion, tag) {
  const parsed = parseReleaseTag(tag);
  if (packageVersion !== parsed.version) {
    throw new Error(
      `Release tag "${tag}" expects package.json version "${parsed.version}", but found "${packageVersion}".`,
    );
  }
  return parsed;
}

/**
 * Normalize a git repository URL into a clean HTTPS web URL, or return null if unsupported.
 */
export function normalizeRepositoryUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  let cleaned = rawUrl.trim();
  if (!cleaned) return null;

  if (cleaned.startsWith("git+")) {
    cleaned = cleaned.slice(4);
  }

  const sshMatch = /^git@github\.com:([^/]+\/[^/]+?)(?:\.git)?\/?$/i.exec(cleaned);
  if (sshMatch) {
    return `https://github.com/${sshMatch[1]}`;
  }

  cleaned = cleaned
    .replace(/\/+$/, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
  if (!/^https?:\/\/[^/\s]+\/.+/i.test(cleaned)) {
    return null;
  }
  return cleaned;
}

/**
 * Parse a commit record into a categorized Conventional Commit entry.
 */
export function parseCommitEntry(entry) {
  const subject = entry.subject.trim();
  const body = entry.body ?? "";
  const match = CONVENTIONAL_HEADER_RE.exec(subject);

  if (!match) {
    const breaking = BREAKING_BODY_RE.test(body);
    return {
      hash: entry.hash,
      shortHash: entry.shortHash,
      type: null,
      scope: null,
      description: subject,
      breaking,
      section: breaking ? "breaking" : "other",
    };
  }

  const type = match[1].toLowerCase();
  const scope = match[2] ? match[2].trim() : null;
  const breaking = Boolean(match[3]) || BREAKING_BODY_RE.test(body);
  const description = match[4].trim();
  const section = breaking ? "breaking" : (TYPE_TO_SECTION.get(type) ?? "other");

  return {
    hash: entry.hash,
    shortHash: entry.shortHash,
    type,
    scope,
    description,
    breaking,
    section,
  };
}

function linkPullRequests(text, repoUrl) {
  if (!repoUrl) return text;
  return text.replace(/\(#(\d+)\)/g, `([#$1](${repoUrl}/pull/$1))`);
}

/**
 * Format grouped Markdown release notes for a tag.
 */
export function formatReleaseNotes(options) {
  const { tag, previousTag, commits, tarballName, sha256 } = options;
  const repoUrl = normalizeRepositoryUrl(options.repoUrl ?? undefined);
  const buckets = new Map(SECTION_DEFS.map((def) => [def.id, []]));

  for (const commit of commits) {
    const parsed = parseCommitEntry(commit);
    const list = buckets.get(parsed.section) ?? buckets.get("other");
    list.push(parsed);
  }

  const blocks = [];
  for (const def of SECTION_DEFS) {
    const items = buckets.get(def.id);
    if (!items || items.length === 0) continue;

    const lines = items.map((item) => {
      const scopePrefix = item.scope ? `**${item.scope}**: ` : "";
      const description = linkPullRequests(item.description, repoUrl);
      const ref = repoUrl
        ? `([${item.shortHash}](${repoUrl}/commit/${item.hash}))`
        : `(\`${item.shortHash}\`)`;
      return `- ${scopePrefix}${description} ${ref}`;
    });
    blocks.push(`### ${def.title}\n\n${lines.join("\n")}`);
  }

  if (blocks.length === 0) {
    blocks.push("- Maintenance release with no additional non-merge commits.");
  }

  if (tarballName && sha256) {
    blocks.push(`### Package Checksum\n\n\`\`\`text\n${sha256}  ${tarballName}\n\`\`\``);
  }

  if (previousTag && repoUrl) {
    blocks.push(`**Full Changelog**: ${repoUrl}/compare/${previousTag}...${tag}`);
  }

  return `${blocks.join("\n\n")}\n`;
}

function parseArgs(argv) {
  const options = {
    tag: process.env.RELEASE_TAG ?? "",
    checkVersion: false,
    checkOnly: false,
    repoUrl: "",
    tarball: "",
    sha256: "",
    writePath: "",
    githubOutput: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      const value = argv[i + 1];
      if (value === undefined) {
        throw new Error(`Missing value for flag ${arg}`);
      }
      i += 1;
      return value;
    };

    switch (arg) {
      case "--tag":
        options.tag = next();
        break;
      case "--check-version":
        options.checkVersion = true;
        break;
      case "--check-only":
        options.checkOnly = true;
        break;
      case "--repo-url":
        options.repoUrl = next();
        break;
      case "--tarball":
        options.tarball = next();
        break;
      case "--sha256":
        options.sha256 = next();
        break;
      case "--write":
        options.writePath = next();
        break;
      case "--github-output":
        options.githubOutput = next();
        break;
      default:
        throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return options;
}

function readPackageJson(cwd) {
  const pkgPath = resolve(cwd, "package.json");
  return JSON.parse(readFileSync(pkgPath, "utf8"));
}

function writeGithubOutputs(outputPath, entries) {
  const lines = [];
  for (const [key, rawValue] of Object.entries(entries)) {
    const value = String(rawValue);
    if (/[\r\n]/.test(value)) {
      throw new Error(`Refusing to write multiline value for GitHub output "${key}"`);
    }
    lines.push(`${key}=${value}`);
  }
  appendFileSync(outputPath, `${lines.join("\n")}\n`, "utf8");
}

function runGit(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function readCommitsSince(previousTag, tag, cwd) {
  const range = previousTag ? `${previousTag}..${tag}` : tag;
  const output = runGit(["log", "--no-merges", "--format=%H%x1f%h%x1f%s%x1f%b%x1e", range], cwd);

  const commits = [];
  for (const rawRecord of output.split("\x1e")) {
    const record = rawRecord.replace(/^\n+/, "");
    if (!record.trim()) continue;
    const [hash = "", shortHash = "", subject = "", body = ""] = record.split("\x1f");
    if (!hash.trim() || !subject.trim()) continue;
    commits.push({
      hash: hash.trim(),
      shortHash: shortHash.trim(),
      subject: subject.trim(),
      body,
    });
  }
  return commits;
}

function resolveDefaultRepoUrl(pkg) {
  if (process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY) {
    return `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}`;
  }
  const repo = pkg?.repository;
  if (typeof repo === "string") return repo;
  if (repo && typeof repo.url === "string") return repo.url;
  return "";
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();
  const parsed = parseReleaseTag(options.tag);
  const pkg = readPackageJson(cwd);

  if (options.checkVersion) {
    assertPackageVersionMatchesTag(pkg.version, parsed.tag);
  }

  if (options.checkOnly) {
    if (options.githubOutput) {
      writeGithubOutputs(options.githubOutput, {
        tag: parsed.tag,
        version: parsed.version,
        prerelease: parsed.prerelease,
      });
    }
    return;
  }

  const rawTags = runGit(["tag", "--merged", parsed.tag, "--list", "v*"], cwd)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const previousTag = findPreviousTag(rawTags, parsed.tag);
  const commits = readCommitsSince(previousTag, parsed.tag, cwd);
  const repoUrl = options.repoUrl || resolveDefaultRepoUrl(pkg);

  const notes = formatReleaseNotes({
    tag: parsed.tag,
    previousTag,
    commits,
    repoUrl,
    tarballName: options.tarball || undefined,
    sha256: options.sha256 || undefined,
  });

  if (options.githubOutput) {
    writeGithubOutputs(options.githubOutput, {
      tag: parsed.tag,
      version: parsed.version,
      prerelease: parsed.prerelease,
      previous_tag: previousTag ?? "",
    });
  }

  if (options.writePath) {
    const targetPath = resolve(cwd, options.writePath);
    mkdirSync(dirname(targetPath), { recursive: true });
    writeFileSync(targetPath, notes, "utf8");
  } else {
    process.stdout.write(notes);
  }
}

const isMain =
  process.argv[1] !== undefined && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
