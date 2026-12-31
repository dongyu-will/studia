import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import * as StudiaIcons from "../src/icons/index";

const {
  AiIcon,
  CopyIcon,
  RefreshIcon,
  STUDIA_ICON_COUNT,
  STUDIA_ICON_NAMES,
  STUDIA_ICONS,
  StudiaIcon,
  StudyHistoryIcon,
  TimerIcon,
} = StudiaIcons;

describe("studia-ui/icons", () => {
  it("exports all 139 unique feature-driven icons in canonical order", () => {
    expect(STUDIA_ICONS).toHaveLength(139);
    expect(STUDIA_ICON_COUNT).toBe(STUDIA_ICONS.length);
    const names = STUDIA_ICONS.map((entry) => entry.name);
    expect(STUDIA_ICON_NAMES).toEqual(names);
    expect(new Set(names).size).toBe(139);
    for (const entry of STUDIA_ICONS) {
      expect(typeof entry.component).toBe("function");
    }
  });

  it("renders all 139 icons in hybrid, duotone, and luminous modes with clean SVG semantics", () => {
    for (const entry of STUDIA_ICONS) {
      const Icon = entry.component;
      const htmlDefault = renderToString(() => <Icon />);
      expect(htmlDefault).toContain(`data-st-icon="${entry.name}"`);
      expect(htmlDefault).toContain('viewBox="0 0 24 24"');
      expect(htmlDefault).toContain('data-st-mode="duotone"');
      expect(htmlDefault).toContain('data-st-active="false"');
      expect(htmlDefault).toContain('aria-hidden="true"');
      expect(htmlDefault).not.toContain("<defs");

      const htmlActive = renderToString(() => <Icon active />);
      expect(htmlActive).toContain('data-st-mode="luminous"');
      expect(htmlActive).toContain('data-st-active="true"');
      expect(htmlActive).toContain("<defs");

      const htmlDuotoneActive = renderToString(() => <Icon active variant="duotone" />);
      expect(htmlDuotoneActive).toContain('data-st-mode="duotone"');
      expect(htmlDuotoneActive).not.toContain("<defs");

      const htmlLuminous = renderToString(() => <Icon variant="luminous" />);
      expect(htmlLuminous).toContain('data-st-mode="luminous"');
      expect(htmlLuminous).toContain("<defs");
    }
  });

  it("maps study actions to the same named and dynamic icons", () => {
    const actions = {
      "remove-from-list": StudiaIcons.RemoveFromListIcon,
      "review-mark": StudiaIcons.ReviewMarkIcon,
      pomodoro: StudiaIcons.PomodoroIcon,
      vocab: StudiaIcons.VocabIcon,
      translate: StudiaIcons.TranslateIcon,
      heatmap: StudiaIcons.HeatmapIcon,
      progress: StudiaIcons.ProgressIcon,
      volume: StudiaIcons.VolumeIcon,
      "volume-off": StudiaIcons.VolumeOffIcon,
    };
    for (const [name, Icon] of Object.entries(actions)) {
      expect(STUDIA_ICONS.find((entry) => entry.name === name)?.component).toBe(Icon);
      const html = renderToString(() => (
        <>
          <Icon variant="luminous" size={16} />
          <Icon active size={24} />
        </>
      ));
      const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
      expect(ids.length).toBeGreaterThanOrEqual(2);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(html).toContain(`url(#${id})`);
    }
  });

  it("assigns collision-free defs IDs across concurrent luminous renders and supports active copy state", () => {
    const html = renderToString(() => (
      <>
        <AiIcon variant="luminous" size={16} />
        <AiIcon variant="luminous" size={24} />
        <CopyIcon variant="luminous" active />
      </>
    ));
    const ids = [...html.matchAll(/id="(st-ic-[^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).toContain('data-st-icon="copy"');
    expect(html).toContain('data-st-mode="luminous"');
    expect(html).toContain('data-st-active="true"');
    expect(html).toContain("st-ic-lum-copy-check");
  });

  it("supports dynamic StudiaIcon dispatch across feature modules, accessible labels, and loading state", () => {
    const html = renderToString(() => (
      <>
        <StudiaIcon name="snap-scan" size={24} label="Snap scan question" />
        <StudiaIcon name="formula" size={20} active />
        <StudiaIcon name="mistakes" size={20} active />
        <StudiaIcon name="exam-paper" size={20} />
        <StudiaIcon name="split-view" size={20} />
        <StudiaIcon name="stack-view" size={20} />
        <StudiaIcon name="annotate" size={20} />
        <StudiaIcon name="eye-off" size={20} />
        <StudiaIcon name="suspend" size={20} />
        <StudiaIcon name="diagnostics" size={20} active />
        <StudiaIcon name="question-graph" size={20} />
        <StudiaIcon name="layout-grid" size={20} />
        <StudiaIcon name="sliders" size={20} />
        <StudiaIcon name="layers" size={20} active />
        <StudiaIcon name="shield" size={20} />
        <StudiaIcon name="database" size={20} />
        <StudiaIcon name="sun" size={20} />
        <StudiaIcon name="moon" size={20} />
        <StudiaIcon name="coins" size={20} />
        <StudiaIcon name="level-up" size={20} active />
        <StudiaIcon name="wings-shield" size={20} active />
        <StudiaIcon name="university" size={20} />
        <StudiaIcon name="major-lookup" size={20} />
        <StudiaIcon name="mentor" size={20} />
        <StudiaIcon name="resume" size={20} />
        <StudiaIcon name="mail" size={20} />
        <StudiaIcon name="phone" size={20} />
        <StudiaIcon name="award" size={20} />
        <StudiaIcon name="calculator" size={20} />
        <StudiaIcon name="map-pin" size={20} />
        <StudiaIcon name="palette" size={20} />
        <StudiaIcon name="contrast" size={20} />
        <StudiaIcon name="menu" size={20} />
        <StudiaIcon name="redo" size={20} />
        <StudiaIcon name="paragraph-format" size={20} />
        <StudiaIcon name="send" size={20} />
        <StudiaIcon name="merge" size={20} />
        <StudiaIcon name="compress" size={20} />
        <StudiaIcon name="scissors" size={20} />
        <StudiaIcon name="stamp" size={20} />
        <StudiaIcon name="file-image" size={20} />
        <StudiaIcon name="check-circle" size={20} active />
        <StudiaIcon name="vocab" size={20} active />
        <StudiaIcon name="translate" size={20} active />
        <StudiaIcon name="volume" size={20} active />
        <StudiaIcon name="volume-off" size={20} />
        <StudiaIcon name="eraser" size={20} />
        <StudiaIcon name="sparkle" size={20} active />
        <StudiaIcon name="chevron-right" size={20} />
        <AiIcon loading size="lg" />
        <StudiaIcon name="review" loading size="md" />
        <StudyHistoryIcon loading size="sm" />
        <RefreshIcon loading size="md" />
        <TimerIcon loading size="sm" />
      </>
    ));
    for (const name of [
      "snap-scan",
      "formula",
      "mistakes",
      "exam-paper",
      "split-view",
      "stack-view",
      "annotate",
      "eye-off",
      "suspend",
      "diagnostics",
      "question-graph",
      "layout-grid",
      "sliders",
      "layers",
      "shield",
      "database",
      "sun",
      "moon",
      "coins",
      "level-up",
      "wings-shield",
      "university",
      "major-lookup",
      "mentor",
      "resume",
      "mail",
      "phone",
      "award",
      "calculator",
      "map-pin",
      "palette",
      "contrast",
      "menu",
      "vocab",
      "translate",
      "volume",
      "volume-off",
      "redo",
      "paragraph-format",
      "send",
      "merge",
      "compress",
      "scissors",
      "stamp",
      "file-image",
      "ai",
      "review",
      "study-history",
      "refresh",
      "timer",
    ]) {
      expect(html).toContain(`data-st-icon="${name}"`);
    }
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Snap scan question"');
    expect(html).toContain("--st-icon-size:24px");
    expect(html).toContain('data-st-loading="true"');
  });

  it("themes accent-toned luminous icons via --st-icon-accent-* tokens with fallbacks", () => {
    const accentIcons = [
      StudiaIcons.HomeIcon,
      StudiaIcons.ReviewIcon,
      StudiaIcons.BankIcon,
      StudiaIcons.EditIcon,
      StudiaIcons.ParagraphFormatIcon,
      StudiaIcons.SendIcon,
      StudiaIcons.ScissorsIcon,
      StudiaIcons.ExamPaperIcon,
      StudiaIcons.VolumeIcon,
    ];
    for (const Icon of accentIcons) {
      const html = renderToString(() => <Icon variant="luminous" />);
      expect(html).toContain("var(--st-icon-accent-start,");
      expect(html).toContain("var(--st-icon-accent-end,");
    }
  });
});
