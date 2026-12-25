import type { JSX } from "@solidjs/web";

export type RichTokenKind =
  | "whitespace"
  | "text"
  | "negation"
  | "key"
  | "operator"
  | "value"
  | "invalid";

export interface RichToken {
  kind: RichTokenKind;
  raw: string;
  start: number;
  end: number;
  fieldKey?: string;
}

export interface RichFilterEntry {
  key: string;
  rawKey: string;
  value: string;
  rawValue: string;
  negated: boolean;
  start: number;
  end: number;
  keyStart: number;
  keyEnd: number;
  operatorStart: number;
  operatorEnd: number;
  valueStart: number;
  valueEnd: number;
}

export interface ParsedRichQuery {
  raw: string;
  text: string;
  terms: string[];
  filters: RichFilterEntry[];
  tokens: RichToken[];
}

export interface RichInputOption {
  value: string;
  label?: string;
  description?: string;
  keywords?: readonly string[];
  icon?: JSX.Element | (() => JSX.Element);
  disabled?: boolean;
}

export interface RichInputField {
  key: string;
  label: string;
  aliases?: readonly string[];
  description?: string;
  icon?: JSX.Element | (() => JSX.Element);
  placeholder?: string;
  options?:
    | readonly RichInputOption[]
    | ((query: string, parsed: ParsedRichQuery) => readonly RichInputOption[]);
  allowNegation?: boolean;
}

export type ActiveRichContext =
  | {
      mode: "field";
      negated: boolean;
      query: string;
      replaceStart: number;
      replaceEnd: number;
      anchorStart: number;
      anchorEnd: number;
    }
  | {
      mode: "value";
      field: RichInputField;
      negated: boolean;
      rawKey: string;
      query: string;
      quoted: boolean;
      replaceStart: number;
      replaceEnd: number;
      anchorStart: number;
      anchorEnd: number;
    };

export interface RichSuggestionResult {
  value: string;
  caret: number;
}

function isWhitespaceChar(ch: string): boolean {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\u3000";
}

function isOperatorChar(ch: string): boolean {
  return ch === ":" || ch === "：";
}

export function buildFieldLookup(fields: readonly RichInputField[]): Map<string, RichInputField> {
  const map = new Map<string, RichInputField>();
  for (const field of fields) {
    const keyLower = field.key.trim().toLowerCase();
    if (keyLower && !map.has(keyLower)) {
      map.set(keyLower, field);
    }
    if (field.aliases) {
      for (const alias of field.aliases) {
        const aliasLower = alias.trim().toLowerCase();
        if (aliasLower && !map.has(aliasLower)) {
          map.set(aliasLower, field);
        }
      }
    }
  }
  return map;
}

function scanSegmentEnd(input: string, start: number): number {
  let i = start;
  let inQuotes = false;
  let escaped = false;
  while (i < input.length) {
    const ch = input[i];
    if (escaped) {
      escaped = false;
      i += 1;
      continue;
    }
    if (inQuotes) {
      if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inQuotes = false;
      }
      i += 1;
      continue;
    }
    if (isWhitespaceChar(ch)) {
      break;
    }
    if (ch === '"') {
      inQuotes = true;
    }
    i += 1;
  }
  return i;
}

function unquoteRichValue(raw: string): { value: string; quoted: boolean } {
  if (!raw.startsWith('"')) {
    return { value: raw, quoted: false };
  }
  let out = "";
  let escaped = false;
  const endLimit =
    raw.length > 1 && raw.endsWith('"') && !isTrailingEscaped(raw) ? raw.length - 1 : raw.length;
  for (let i = 1; i < endLimit; i += 1) {
    const ch = raw[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    out += ch;
  }
  if (escaped) {
    out += "\\";
  }
  return { value: out, quoted: true };
}

function isTrailingEscaped(raw: string): boolean {
  let backslashes = 0;
  for (let i = raw.length - 2; i >= 1; i -= 1) {
    if (raw[i] === "\\") backslashes += 1;
    else break;
  }
  return backslashes % 2 === 1;
}

function findOperatorIndex(input: string, start: number, end: number): number {
  for (let i = start; i < end; i += 1) {
    const ch = input[i];
    if (ch === '"') return -1;
    if (isOperatorChar(ch)) return i;
  }
  return -1;
}

export interface ParsedSegment {
  start: number;
  end: number;
  whitespace: boolean;
  negated: boolean;
  keyStart: number;
  keyEnd: number;
  operatorIndex: number;
  valueStart: number;
  valueEnd: number;
  field?: RichInputField;
  invalid: boolean;
}

export function scanRichSegments(
  input: string,
  lookup: ReadonlyMap<string, RichInputField>,
): ParsedSegment[] {
  const segments: ParsedSegment[] = [];
  let i = 0;
  while (i < input.length) {
    if (isWhitespaceChar(input[i])) {
      const start = i;
      while (i < input.length && isWhitespaceChar(input[i])) {
        i += 1;
      }
      segments.push({
        start,
        end: i,
        whitespace: true,
        negated: false,
        keyStart: start,
        keyEnd: start,
        operatorIndex: -1,
        valueStart: start,
        valueEnd: i,
        invalid: false,
      });
      continue;
    }

    const start = i;
    const end = scanSegmentEnd(input, start);
    const opIdx = findOperatorIndex(input, start, end);
    const negated = opIdx > start && input[start] === "-";
    const keyStart = negated ? start + 1 : start;
    const keyEnd = opIdx > keyStart ? opIdx : start;
    const hasFilterSyntax = opIdx > keyStart;

    if (!hasFilterSyntax) {
      segments.push({
        start,
        end,
        whitespace: false,
        negated: input[start] === "-" && end > start + 1,
        keyStart: start,
        keyEnd: start,
        operatorIndex: -1,
        valueStart: start,
        valueEnd: end,
        invalid: false,
      });
      i = end;
      continue;
    }

    const rawKey = input.slice(keyStart, keyEnd);
    const field = lookup.get(rawKey.toLowerCase());
    const invalid = !field || (negated && field.allowNegation === false);
    segments.push({
      start,
      end,
      whitespace: false,
      negated,
      keyStart,
      keyEnd,
      operatorIndex: opIdx,
      valueStart: opIdx + 1,
      valueEnd: end,
      field,
      invalid,
    });
    i = end;
  }
  return segments;
}

export function parseRichQueryFromSegments(
  input: string,
  segments: readonly ParsedSegment[],
): ParsedRichQuery {
  const tokens: RichToken[] = [];
  const terms: string[] = [];
  const filters: RichFilterEntry[] = [];

  for (const seg of segments) {
    if (seg.whitespace) {
      tokens.push({
        kind: "whitespace",
        raw: input.slice(seg.start, seg.end),
        start: seg.start,
        end: seg.end,
      });
      continue;
    }

    if (seg.operatorIndex === -1) {
      const raw = input.slice(seg.start, seg.end);
      tokens.push({
        kind: "text",
        raw,
        start: seg.start,
        end: seg.end,
      });
      terms.push(raw);
      continue;
    }

    if (seg.invalid || !seg.field) {
      tokens.push({
        kind: "invalid",
        raw: input.slice(seg.start, seg.end),
        start: seg.start,
        end: seg.end,
        fieldKey: seg.field?.key,
      });
      continue;
    }

    if (seg.negated) {
      tokens.push({
        kind: "negation",
        raw: "-",
        start: seg.start,
        end: seg.keyStart,
        fieldKey: seg.field.key,
      });
    }

    const rawKey = input.slice(seg.keyStart, seg.keyEnd);
    tokens.push({
      kind: "key",
      raw: rawKey,
      start: seg.keyStart,
      end: seg.keyEnd,
      fieldKey: seg.field.key,
    });

    const operatorEnd = seg.operatorIndex + 1;
    tokens.push({
      kind: "operator",
      raw: input.slice(seg.operatorIndex, operatorEnd),
      start: seg.operatorIndex,
      end: operatorEnd,
      fieldKey: seg.field.key,
    });

    const rawValue = input.slice(seg.valueStart, seg.valueEnd);
    if (rawValue.length > 0) {
      tokens.push({
        kind: "value",
        raw: rawValue,
        start: seg.valueStart,
        end: seg.valueEnd,
        fieldKey: seg.field.key,
      });
      const unquoted = unquoteRichValue(rawValue);
      if (unquoted.value.length > 0) {
        filters.push({
          key: seg.field.key,
          rawKey,
          value: unquoted.value,
          rawValue,
          negated: seg.negated,
          start: seg.start,
          end: seg.end,
          keyStart: seg.keyStart,
          keyEnd: seg.keyEnd,
          operatorStart: seg.operatorIndex,
          operatorEnd,
          valueStart: seg.valueStart,
          valueEnd: seg.valueEnd,
        });
      }
    }
  }

  return {
    raw: input,
    text: terms.join(" "),
    terms,
    filters,
    tokens,
  };
}

export function parseRichQuery(input: string, fields: readonly RichInputField[]): ParsedRichQuery {
  const lookup = buildFieldLookup(fields);
  const segments = scanRichSegments(input, lookup);
  return parseRichQueryFromSegments(input, segments);
}

export function getActiveRichContextFromSegments(
  input: string,
  caret: number,
  segments: readonly ParsedSegment[],
): ActiveRichContext {
  const clampedCaret = Math.max(0, Math.min(caret, input.length));

  const activeSeg = segments.find(
    (seg) => !seg.whitespace && clampedCaret >= seg.start && clampedCaret <= seg.end,
  );

  if (!activeSeg) {
    return {
      mode: "field",
      negated: false,
      query: "",
      replaceStart: clampedCaret,
      replaceEnd: clampedCaret,
      anchorStart: clampedCaret,
      anchorEnd: clampedCaret,
    };
  }

  if (
    activeSeg.operatorIndex !== -1 &&
    activeSeg.field &&
    !(activeSeg.negated && activeSeg.field.allowNegation === false) &&
    clampedCaret >= activeSeg.operatorIndex + 1
  ) {
    const operatorEnd = activeSeg.operatorIndex + 1;
    const typedSlice = input.slice(operatorEnd, clampedCaret);
    const parsedPrefix = unquoteRichValue(typedSlice);
    return {
      mode: "value",
      field: activeSeg.field,
      negated: activeSeg.negated,
      rawKey: input.slice(activeSeg.keyStart, activeSeg.keyEnd),
      query: parsedPrefix.value,
      quoted: parsedPrefix.quoted || input.slice(operatorEnd, activeSeg.end).startsWith('"'),
      replaceStart: operatorEnd,
      replaceEnd: activeSeg.end,
      anchorStart: activeSeg.keyStart,
      anchorEnd: operatorEnd,
    };
  }

  const rawSegment = input.slice(activeSeg.start, activeSeg.end);
  const negated = rawSegment.startsWith("-");
  const replaceStart = activeSeg.start;
  const replaceEnd = activeSeg.end;
  const wordWithoutNegation = negated ? rawSegment.slice(1) : rawSegment;
  const query =
    activeSeg.operatorIndex !== -1
      ? input.slice(activeSeg.keyStart, Math.min(clampedCaret, activeSeg.keyEnd))
      : wordWithoutNegation.slice(
          0,
          Math.max(0, clampedCaret - (negated ? activeSeg.start + 1 : activeSeg.start)),
        );

  return {
    mode: "field",
    negated,
    query,
    replaceStart,
    replaceEnd,
    anchorStart: replaceStart,
    anchorEnd: clampedCaret,
  };
}

export function getActiveRichContext(
  input: string,
  caret: number,
  fields: readonly RichInputField[],
): ActiveRichContext {
  const lookup = buildFieldLookup(fields);
  const segments = scanRichSegments(input, lookup);
  return getActiveRichContextFromSegments(input, caret, segments);
}

export function filterRichFields(
  fields: readonly RichInputField[],
  query: string,
  negated = false,
): readonly RichInputField[] {
  const eligible = negated ? fields.filter((f) => f.allowNegation !== false) : fields;
  const needle = query.trim().toLowerCase();
  if (!needle) return eligible;
  return eligible.filter((field) => {
    if (field.key.toLowerCase().includes(needle)) return true;
    if (field.label.toLowerCase().includes(needle)) return true;
    return Boolean(field.aliases?.some((alias) => alias.toLowerCase().includes(needle)));
  });
}

export function filterRichOptions(
  options: readonly RichInputOption[],
  query: string,
): readonly RichInputOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return options;
  return options.filter((option) => {
    if (option.value.toLowerCase().includes(needle)) return true;
    if (option.label?.toLowerCase().includes(needle)) return true;
    if (option.description?.toLowerCase().includes(needle)) return true;
    return Boolean(option.keywords?.some((kw) => kw.toLowerCase().includes(needle)));
  });
}

export function formatRichValue(rawValue: string): string {
  const needsQuotes = /[\s\u3000"]/.test(rawValue);
  if (!needsQuotes) return rawValue;
  const escaped = rawValue.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `"${escaped}"`;
}

export function applyRichFieldSuggestion(
  input: string,
  context: Extract<ActiveRichContext, { mode: "field" }>,
  field: RichInputField,
): RichSuggestionResult {
  const prefix = input.slice(0, context.replaceStart);
  const suffix = input.slice(context.replaceEnd);
  const inserted = `${context.negated ? "-" : ""}${field.key}:`;
  return {
    value: `${prefix}${inserted}${suffix}`,
    caret: prefix.length + inserted.length,
  };
}

export function applyRichValueSuggestion(
  input: string,
  context: Extract<ActiveRichContext, { mode: "value" }>,
  optionValue: string,
): RichSuggestionResult {
  const prefix = input.slice(0, context.replaceStart);
  const suffix = input.slice(context.replaceEnd);
  const formatted = formatRichValue(optionValue);
  const needsTrailingSpace = suffix.length === 0 || !isWhitespaceChar(suffix[0]);
  const inserted = needsTrailingSpace ? `${formatted} ` : formatted;
  const caretOffset = needsTrailingSpace ? inserted.length : inserted.length + 1;
  return {
    value: `${prefix}${inserted}${suffix}`,
    caret: Math.min(prefix.length + caretOffset, prefix.length + inserted.length + suffix.length),
  };
}
