import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  assertPackageVersionMatchesTag,
  compareSemVer,
  findPreviousTag,
  formatReleaseNotes,
  normalizeRepositoryUrl,
  parseCommitEntry,
  parseReleaseTag,
} from "../scripts/release-notes.mjs";

describe("parseReleaseTag", () => {
  it("parses stable SemVer tags", () => {
    expect(parseReleaseTag("v0.3.2")).toEqual({
      tag: "v0.3.2",
      version: "0.3.2",
      major: 0,
      minor: 3,
      patch: 2,
      prereleaseId: null,
      prerelease: false,
    });
  });

  it("parses prerelease SemVer tags", () => {
    expect(parseReleaseTag("v1.0.0-beta.1")).toEqual({
      tag: "v1.0.0-beta.1",
      version: "1.0.0-beta.1",
      major: 1,
      minor: 0,
      patch: 0,
      prereleaseId: "beta.1",
      prerelease: true,
    });
    expect(parseReleaseTag("v1.0.0-rc.2")).toMatchObject({
      version: "1.0.0-rc.2",
      prerelease: true,
    });
  });

  it("rejects invalid tags and shell metacharacters", () => {
    for (const invalid of ["0.3.2", "v01.0.0", "v0.3", "v1.0.0+build", "v1.0.0;echo hi", ""]) {
      expect(() => parseReleaseTag(invalid)).toThrow(/Invalid SemVer release tag/);
    }
  });
});

describe("compareSemVer and findPreviousTag", () => {
  it("follows SemVer 2.0.0 precedence rules", () => {
    expect(compareSemVer("v0.3.0-beta.1", "v0.3.0")).toBeLessThan(0);
    expect(compareSemVer("v0.3.0-alpha.1", "v0.3.0-beta.1")).toBeLessThan(0);
    expect(compareSemVer("v0.3.0-beta.2", "v0.3.0-beta.10")).toBeLessThan(0);
    expect(compareSemVer("v0.3.0-1", "v0.3.0-alpha")).toBeLessThan(0);
    expect(compareSemVer("v0.10.0", "v0.9.0")).toBeGreaterThan(0);
    expect(compareSemVer("v1.0.0", "v1.0.0")).toBe(0);
  });

  it("selects previous stable tag for stable releases and includes prereleases for prerelease tags", () => {
    const tags = ["v0.2.0", "v0.3.2", "v0.4.0-rc.1", "v0.4.0-rc.2", "v0.4.0", "not-a-tag"];

    expect(findPreviousTag(tags, "v0.4.0")).toBe("v0.3.2");
    expect(findPreviousTag(tags, "v0.4.0-rc.2")).toBe("v0.4.0-rc.1");
    expect(findPreviousTag(tags, "v0.4.0-rc.1")).toBe("v0.3.2");
    expect(findPreviousTag(tags, "v0.2.0")).toBeNull();
  });
});

describe("assertPackageVersionMatchesTag", () => {
  it("accepts matching versions and fails with context on mismatch", () => {
    expect(assertPackageVersionMatchesTag("0.3.2", "v0.3.2").version).toBe("0.3.2");
    expect(() => assertPackageVersionMatchesTag("0.3.1", "v0.3.2")).toThrow(
      /Release tag "v0.3.2" expects package.json version "0.3.2", but found "0.3.1"/,
    );
  });
});

describe("normalizeRepositoryUrl", () => {
  it("normalizes git+https, https, and GitHub SSH URLs", () => {
    expect(normalizeRepositoryUrl("git+https://github.com/dongyu-will/studia.git")).toBe(
      "https://github.com/dongyu-will/studia",
    );
    expect(normalizeRepositoryUrl("https://github.com/dongyu-will/studia.git/")).toBe(
      "https://github.com/dongyu-will/studia",
    );
    expect(normalizeRepositoryUrl("git@github.com:dongyu-will/studia.git")).toBe(
      "https://github.com/dongyu-will/studia",
    );
    expect(normalizeRepositoryUrl("")).toBeNull();
    expect(normalizeRepositoryUrl("file:../local")).toBeNull();
  });
});

describe("parseCommitEntry and formatReleaseNotes", () => {
  it("groups Conventional Commits, detects breaking changes, links PRs/commits, and includes checksum", () => {
    expect(
      parseCommitEntry({
        hash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        shortHash: "aaaaaaa",
        subject: "feat(dialog): change open API",
        body: "BREAKING CHANGE: renamed prop",
      }).section,
    ).toBe("breaking");

    const notes = formatReleaseNotes({
      tag: "v0.4.0",
      previousTag: "v0.3.2",
      repoUrl: "git+https://github.com/dongyu-will/studia.git",
      tarballName: "studia-ui-0.4.0.tgz",
      sha256: "deadbeef",
      commits: [
        { hash: "1111111", shortHash: "1111111", subject: "feat(cards): add Bento resize (#30)" },
        { hash: "2222222", shortHash: "2222222", subject: "fix(sheet): clamp snap height" },
        { hash: "3333333", shortHash: "3333333", subject: "a11y: improve focus ring" },
        { hash: "4444444", shortHash: "4444444", subject: "perf(optics): cache filter map" },
        { hash: "5555555", shortHash: "5555555", subject: "docs: document release flow" },
        { hash: "6666666", shortHash: "6666666", subject: "chore: update config" },
        { hash: "7777777", shortHash: "7777777", subject: "misc non-conventional update" },
        {
          hash: "8888888",
          shortHash: "8888888",
          subject: "feat(api)!: drop legacy alias",
        },
      ],
    });

    expect(notes).toContain("### Breaking Changes");
    expect(notes).toContain("### Features");
    expect(notes).toContain("### Bug Fixes");
    expect(notes).toContain("### Accessibility");
    expect(notes).toContain("### Performance");
    expect(notes).toContain("### Documentation");
    expect(notes).toContain("### Maintenance");
    expect(notes).toContain("### Other Changes");
    expect(notes).toContain(
      "- **cards**: add Bento resize ([#30](https://github.com/dongyu-will/studia/pull/30)) ([1111111](https://github.com/dongyu-will/studia/commit/1111111))",
    );
    expect(notes).toContain("### Package Checksum\n\n```text\ndeadbeef  studia-ui-0.4.0.tgz\n```");
    expect(notes).toContain(
      "**Full Changelog**: https://github.com/dongyu-will/studia/compare/v0.3.2...v0.4.0",
    );
  });

  it("emits a clean fallback when there are no commits", () => {
    const notes = formatReleaseNotes({
      tag: "v0.3.2",
      previousTag: null,
      commits: [],
      repoUrl: null,
    });
    expect(notes).toBe("- Maintenance release with no additional non-merge commits.\n");
  });
});

function withFixtureRepo(fn: (repoDir: string) => void): void {
  const repoDir = mkdtempSync(join(tmpdir(), "studia-release-notes-test-"));
  const runGit = (args: string[]) =>
    execFileSync("git", args, {
      cwd: repoDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });

  try {
    runGit(["init", "-b", "main"]);
    runGit(["config", "user.name", "Test User"]);
    runGit(["config", "user.email", "test@example.com"]);

    const writePkg = (version: string) =>
      writeFileSync(
        join(repoDir, "package.json"),
        JSON.stringify(
          {
            name: "studia-ui",
            version,
            repository: {
              type: "git",
              url: "git+https://github.com/example/studia.git",
            },
          },
          null,
          2,
        ),
      );

    writePkg("0.3.1");
    runGit(["add", "package.json"]);
    runGit(["commit", "-m", "chore: initial release"]);
    runGit(["tag", "v0.3.1"]);

    writePkg("0.3.2");
    runGit(["add", "package.json"]);
    runGit(["commit", "-m", "fix(dropzone): keep composite opacity (#42)"]);
    runGit(["tag", "v0.3.2"]);

    fn(repoDir);
  } finally {
    rmSync(repoDir, { recursive: true, force: true });
  }
}

describe("release-notes CLI", () => {
  const scriptPath = resolve("scripts/release-notes.mjs");
  const cleanEnv = {
    ...process.env,
    GITHUB_SERVER_URL: "",
    GITHUB_REPOSITORY: "",
  };

  it("generates release notes from an isolated fixture repository", () => {
    withFixtureRepo((repoDir) => {
      const output = execFileSync(
        process.execPath,
        [scriptPath, "--tag", "v0.3.2", "--check-version"],
        { cwd: repoDir, env: cleanEnv, encoding: "utf8" },
      );
      expect(output).toContain("### Bug Fixes");
      expect(output).toContain(
        "**dropzone**: keep composite opacity ([#42](https://github.com/example/studia/pull/42))",
      );
      expect(output).toContain(
        "**Full Changelog**: https://github.com/example/studia/compare/v0.3.1...v0.3.2",
      );
    });
  });

  it("exits non-zero when --check-version does not match package.json", () => {
    withFixtureRepo((repoDir) => {
      expect(() =>
        execFileSync(process.execPath, [scriptPath, "--tag", "v9.9.9", "--check-version"], {
          cwd: repoDir,
          env: cleanEnv,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        }),
      ).toThrow();
    });
  });
});
