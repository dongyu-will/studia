import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import { StudiaProvider } from "../src/provider";
import {
  applyRichFieldSuggestion,
  applyRichValueSuggestion,
  filterRichFields,
  filterRichOptions,
  getActiveRichContext,
  parseRichQuery,
  RichInput,
  type RichInputField,
} from "../src/components/RichInput";
import {
  buildFieldLookup,
  getActiveRichContextFromSegments,
  parseRichQueryFromSegments,
  scanRichSegments,
} from "../src/components/RichInput/query";

const SAMPLE_FIELDS: readonly RichInputField[] = [
  {
    key: "subject",
    label: "学科",
    aliases: ["学科", "subj"],
    options: [
      { value: "高数", label: "高等数学", keywords: ["calculus", "math"] },
      { value: "线代", label: "线性代数", keywords: ["linear"] },
      { value: "概率", label: "概率论与数理统计", keywords: ["prob"] },
    ],
  },
  {
    key: "chapter",
    label: "章节",
    aliases: ["章节"],
    options: [
      { value: "中值 定理", label: "中值定理" },
      { value: "泰勒公式", label: "泰勒公式" },
    ],
  },
  {
    key: "year",
    label: "年份",
    aliases: ["年份"],
    allowNegation: false,
    options: [{ value: "2024" }, { value: "2025" }],
  },
  {
    key: "status",
    label: "状态",
    aliases: ["状态"],
    options: [{ value: "未掌握" }, { value: "已掌握" }],
  },
];

describe("RichInput query parser", () => {
  it("tokenizes contiguously and parses aliases, full-width colons, quotes, and negation", () => {
    const raw = '极限 学科：高数 章节:"中值 定理" -状态:已掌握';
    const parsed = parseRichQuery(raw, SAMPLE_FIELDS);

    expect(parsed.tokens.map((t) => t.raw).join("")).toBe(raw);
    expect(parsed.text).toBe("极限");
    expect(parsed.terms).toEqual(["极限"]);
    expect(parsed.filters).toHaveLength(3);

    expect(parsed.filters[0]).toMatchObject({
      key: "subject",
      rawKey: "学科",
      value: "高数",
      negated: false,
    });
    expect(parsed.filters[1]).toMatchObject({
      key: "chapter",
      rawKey: "章节",
      value: "中值 定理",
      rawValue: '"中值 定理"',
      negated: false,
    });
    expect(parsed.filters[2]).toMatchObject({
      key: "status",
      rawKey: "状态",
      value: "已掌握",
      negated: true,
    });
    expect(parsed.tokens.some((t) => t.kind === "negation" && t.raw === "-")).toBe(true);
    expect(parsed.tokens.some((t) => t.kind === "operator" && t.raw === "：")).toBe(true);
  });

  it("handles escaped quotes, unclosed quotes, and invalid keys/negations", () => {
    const unclosed = '章节:"中值';
    const parsedUnclosed = parseRichQuery(unclosed, SAMPLE_FIELDS);
    expect(parsedUnclosed.tokens.map((t) => t.raw).join("")).toBe(unclosed);
    expect(parsedUnclosed.filters[0]?.value).toBe("中值");

    const escaped = String.raw`章节:"a\"b\\c" -year:2024 unknown:foo`;
    const parsedEscaped = parseRichQuery(escaped, SAMPLE_FIELDS);
    expect(parsedEscaped.tokens.map((t) => t.raw).join("")).toBe(escaped);
    expect(parsedEscaped.filters).toHaveLength(1);
    expect(parsedEscaped.filters[0]?.value).toBe(String.raw`a"b\c`);

    const invalidTokens = parsedEscaped.tokens.filter((t) => t.kind === "invalid");
    expect(invalidTokens.map((t) => t.raw)).toEqual(["-year:2024", "unknown:foo"]);
  });

  it("omits incomplete empty-value filter from filters while keeping key/operator tokens", () => {
    const raw = "极值 subject:";
    const parsed = parseRichQuery(raw, SAMPLE_FIELDS);
    expect(parsed.text).toBe("极值");
    expect(parsed.filters).toEqual([]);
    expect(parsed.tokens.map((t) => `${t.kind}:${t.raw}`)).toEqual([
      "text:极值",
      "whitespace: ",
      "key:subject",
      "operator::",
    ]);
  });

  it("matches parseRichQuery and getActiveRichContext when reusing scanned segments", () => {
    const lookup = buildFieldLookup(SAMPLE_FIELDS);
    const queries = [
      "",
      '极限 学科：高数 章节:"中值 定理" -状态:已掌握',
      String.raw`章节:"a\"b\\c" -year:2024 unknown:foo`,
      "极值 subject:",
      '章节:"中值',
      "极限 -状",
    ];

    for (const raw of queries) {
      const segments = scanRichSegments(raw, lookup);
      expect(parseRichQueryFromSegments(raw, segments)).toEqual(parseRichQuery(raw, SAMPLE_FIELDS));

      const caretPositions = [0, Math.floor(raw.length / 2), raw.length];
      for (const caret of caretPositions) {
        expect(getActiveRichContextFromSegments(raw, caret, segments)).toEqual(
          getActiveRichContext(raw, caret, SAMPLE_FIELDS),
        );
      }
    }
  });
});

describe("RichInput active context & suggestions", () => {
  it("resolves field and value contexts accurately across caret positions", () => {
    expect(getActiveRichContext("", 0, SAMPLE_FIELDS)).toMatchObject({
      mode: "field",
      negated: false,
      query: "",
    });

    const afterSpace = getActiveRichContext("极限 ", 3, SAMPLE_FIELDS);
    expect(afterSpace).toMatchObject({
      mode: "field",
      negated: false,
      query: "",
      replaceStart: 3,
      replaceEnd: 3,
    });

    const negatedPrefix = getActiveRichContext("极限 -状", 5, SAMPLE_FIELDS);
    expect(negatedPrefix).toMatchObject({
      mode: "field",
      negated: true,
      query: "状",
      replaceStart: 3,
      replaceEnd: 5,
    });

    const afterColon = getActiveRichContext("极限 学科：", 6, SAMPLE_FIELDS);
    expect(afterColon).toMatchObject({
      mode: "value",
      rawKey: "学科",
      query: "",
      quoted: false,
      replaceStart: 6,
      replaceEnd: 6,
      anchorStart: 3,
      anchorEnd: 6,
    });

    const insideQuoted = getActiveRichContext('章节:"中值 定理" 极限', 6, SAMPLE_FIELDS);
    expect(insideQuoted).toMatchObject({
      mode: "value",
      query: "中值",
      quoted: true,
      replaceStart: 3,
      replaceEnd: 10,
    });
  });

  it("filters fields and options and splices suggestions cleanly", () => {
    expect(filterRichFields(SAMPLE_FIELDS, "", true).map((f) => f.key)).not.toContain("year");
    expect(filterRichFields(SAMPLE_FIELDS, "subj").map((f) => f.key)).toEqual(["subject"]);
    expect(
      filterRichOptions(
        typeof SAMPLE_FIELDS[0].options === "function" ? [] : SAMPLE_FIELDS[0].options!,
        "calculus",
      ).map((o) => o.value),
    ).toEqual(["高数"]);

    const fieldCtx = getActiveRichContext("极限 -状", 5, SAMPLE_FIELDS);
    if (fieldCtx.mode !== "field") throw new Error("expected field context");
    expect(applyRichFieldSuggestion("极限 -状", fieldCtx, SAMPLE_FIELDS[3])).toEqual({
      value: "极限 -status:",
      caret: 11,
    });

    const valueCtx = getActiveRichContext('章节:"中值" 极限', 6, SAMPLE_FIELDS);
    if (valueCtx.mode !== "value") throw new Error("expected value context");
    expect(applyRichValueSuggestion('章节:"中值" 极限', valueCtx, "中值 定理")).toEqual({
      value: '章节:"中值 定理" 极限',
      caret: 11,
    });

    const endCtx = getActiveRichContext("学科：", 3, SAMPLE_FIELDS);
    if (endCtx.mode !== "value") throw new Error("expected value context");
    expect(applyRichValueSuggestion("学科：", endCtx, "高数")).toEqual({
      value: "学科：高数 ",
      caret: 6,
    });
  });
});

describe("RichInput SSR rendering", () => {
  it("renders native input, mirror highlight tokens, and StudiaProvider scope", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop" appearance="dark" accent="amber">
        <RichInput
          aria-label="题库检索"
          fields={SAMPLE_FIELDS}
          value="极限 学科：高数 -year:2024"
          clearable
        />
      </StudiaProvider>
    ));

    expect(html).toContain("<input");
    expect(html).toContain('aria-label="题库检索"');
    expect(html).toContain('data-rich-mirror="true"');
    expect(html).toContain('data-token="key"');
    expect(html).toContain('data-token="operator"');
    expect(html).toContain('data-token="value"');
    expect(html).toContain('data-token="invalid"');
  });
});
