const DISPLAY_MATH_ENV_RE = /\\(?:d?frac|i{1,3}nt|oint|sum|prod|lim|begin)(?![A-Za-z])/;
const RELATION_TOKEN_RE =
  /(?:\\(?:le|ge|leq|geq|neq|ne|approx|sim|equiv|Rightarrow|Leftrightarrow|rightarrow|to)(?![A-Za-z])|[=<>])/g;

const CJK_CHAR_RE = /[\u4e00-\u9fff]/;
const DATE_ONLY_RE = /^\d{4}[-/.]\d{1,2}(?:[-/.]\d{1,2})?$/;
const NUMBER_ONLY_RE = /^\d+(?:\.\d+)*$/;
const ALPHA_WORD_RE = /[A-Za-z]{3,}/g;
const ALLOWED_MATH_WORD_RE =
  /^(?:arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|ln|log|exp|lim|max|min|sup|inf|det|dim|ker|rank|tr|cov|var|sgn|arg|mod)[a-z]?$/i;
const ALLOWED_DIFF_WORD_RE = /^[a-z]?d[a-z]$/;

const STRONG_MATH_OP_RE = /[=<>≤≥≠≈≡∈∉⊂⊃∪∩→⇒⇔±×÷·∂∫∑∏√^_]|->/;
const BINARY_PLUS_MUL_RE = /[A-Za-z0-9)\]\u0391-\u03c9]\s*[+*]\s*[A-Za-z0-9([\u0391-\u03c9]/;
const BINARY_SLASH_RE = /[A-Za-z0-9)\]\u0391-\u03c9]\s*\/\s*[A-Za-z0-9([\u0391-\u03c9]/;
const BINARY_MINUS_RE = /[A-Za-z0-9)\]\u0391-\u03c9]\s*-\s*[A-Za-z0-9([\u0391-\u03c9]/;
const HAS_MATH_LETTER_OR_BRACKET_RE = /[A-Za-z\u0391-\u03c9()[\]]/;
const FUNC_CALL_RE = /[A-Za-z\u0391-\u03c9]['′’]*\([A-Za-z0-9\u0391-\u03c9,+\-*/^_\s'′’|.]+\)/;
const INTERVAL_RE = /^[[(]\s*[^,[\]()]+\s*,\s*[^,[\]()]+\s*[\])]$/;
const GREEK_OR_INFTY_RE = /[\u0391-\u03a9\u03b1-\u03c9∞]/;

const MATH_UNICODE_MAP: ReadonlyArray<readonly [RegExp, string]> = [
  [/[’′]/g, "'"],
  [/->/g, "\\to "],
  [/≤/g, "\\le "],
  [/≥/g, "\\ge "],
  [/≠/g, "\\neq "],
  [/≈/g, "\\approx "],
  [/≡/g, "\\equiv "],
  [/∈/g, "\\in "],
  [/∉/g, "\\notin "],
  [/⊂/g, "\\subset "],
  [/⊃/g, "\\supset "],
  [/∪/g, "\\cup "],
  [/∩/g, "\\cap "],
  [/∞/g, "\\infty "],
  [/→/g, "\\to "],
  [/⇒/g, "\\Rightarrow "],
  [/⇔/g, "\\Leftrightarrow "],
  [/±/g, "\\pm "],
  [/×/g, "\\times "],
  [/÷/g, "\\div "],
  [/·/g, "\\cdot "],
  [/∂/g, "\\partial "],
];

const INLINE_MATH_ELIGIBLE_CHAR_RE =
  /[A-Za-z0-9 =<>+\-*/^_'|!()[\]{},.~′’≤≥≠≈≡∈∉⊂⊃∪∩∞→⇒⇔±×÷·∂∫∑∏√\u0391-\u03a9\u03b1-\u03c9]/;

export function shouldUseDisplayMath(rawLatex: string): boolean {
  let inner = rawLatex.trim();
  if (!inner) return false;
  if (inner.length >= 4 && inner.startsWith("$$") && inner.endsWith("$$")) {
    inner = inner.slice(2, -2).trim();
  } else if (inner.length >= 2 && inner.startsWith("$") && inner.endsWith("$")) {
    inner = inner.slice(1, -1).trim();
  }
  if (!inner) return false;
  if (DISPLAY_MATH_ENV_RE.test(inner)) return true;
  if (inner.length >= 18) {
    const matches = inner.match(RELATION_TOKEN_RE);
    if (matches && matches.length >= 2) return true;
  }
  return false;
}

export function getPureMathLineKind(content: string): "inline" | "display" | null {
  const trimmed = content.trim();
  if (trimmed.length > 4 && trimmed.startsWith("$$") && trimmed.endsWith("$$")) {
    const inner = trimmed.slice(2, -2);
    return !inner.includes("$$") && inner.trim().length > 0 ? "display" : null;
  }
  if (
    trimmed.length > 2 &&
    trimmed.startsWith("$") &&
    !trimmed.startsWith("$$") &&
    trimmed.endsWith("$") &&
    !trimmed.endsWith("$$")
  ) {
    const inner = trimmed.slice(1, -1);
    let backslashes = 0;
    for (let i = 0; i < inner.length; i += 1) {
      const ch = inner[i];
      if (ch === "\\") {
        backslashes += 1;
        continue;
      }
      if (ch === "$" && backslashes % 2 === 0) {
        return null;
      }
      backslashes = 0;
    }
    return inner.trim().length > 0 ? "inline" : null;
  }
  return null;
}

export function togglePureMathDisplay(content: string): string | null {
  const trimmed = content.trim();
  const kind = getPureMathLineKind(trimmed);
  if (kind === "inline") {
    return `$$${trimmed.slice(1, -1).trim()}$$`;
  }
  if (kind === "display") {
    return `$${trimmed.slice(2, -2).trim()}$`;
  }
  return null;
}

export function formatMathForPlacement(
  content: string,
  placement: "inline" | "standalone",
): string {
  const trimmed = content.trim();
  if (!trimmed) return "";
  const kind = getPureMathLineKind(trimmed);
  if (placement === "inline") {
    if (kind === "display") {
      return `$${trimmed.slice(2, -2).trim()}$`;
    }
    return trimmed;
  }
  if (kind === "inline") {
    const inner = trimmed.slice(1, -1).trim();
    if (shouldUseDisplayMath(inner)) {
      return `$$${inner}$$`;
    }
  }
  return trimmed;
}

function isValidInlineMathCandidate(core: string): boolean {
  if (!core) return false;
  if (DATE_ONLY_RE.test(core) || NUMBER_ONLY_RE.test(core)) return false;

  const words = core.match(ALPHA_WORD_RE);
  if (words) {
    for (const word of words) {
      if (!ALLOWED_MATH_WORD_RE.test(word) && !ALLOWED_DIFF_WORD_RE.test(word)) {
        return false;
      }
    }
  }

  if (STRONG_MATH_OP_RE.test(core)) return true;
  if (BINARY_PLUS_MUL_RE.test(core)) return true;
  if (BINARY_SLASH_RE.test(core)) return true;
  if (HAS_MATH_LETTER_OR_BRACKET_RE.test(core) && BINARY_MINUS_RE.test(core)) return true;
  if (FUNC_CALL_RE.test(core)) return true;
  if (INTERVAL_RE.test(core)) return true;
  if (GREEK_OR_INFTY_RE.test(core)) return true;
  return false;
}

function normalizeInlineMathCore(core: string): string {
  let out = core;
  for (const [pattern, replacement] of MATH_UNICODE_MAP) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/\s+/g, " ");
  out = out.replace(/\s+([)\]])/g, "$1");
  out = out.replace(/([([])\s+/g, "$1");
  return out.trim();
}

export function wrapInlineMathInZhText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (trimmed.includes("$") || trimmed.includes("\\(") || trimmed.includes("\\[")) {
    return trimmed;
  }

  const pieces: Array<{ text: string; wrapped: boolean }> = [];
  let i = 0;
  while (i < trimmed.length) {
    const isMathChar = INLINE_MATH_ELIGIBLE_CHAR_RE.test(trimmed[i]);
    let j = i + 1;
    while (j < trimmed.length && INLINE_MATH_ELIGIBLE_CHAR_RE.test(trimmed[j]) === isMathChar) {
      j += 1;
    }
    const run = trimmed.slice(i, j);
    i = j;

    if (!isMathChar) {
      pieces.push({ text: run, wrapped: false });
      continue;
    }

    let start = 0;
    while (start < run.length) {
      const ch = run[start];
      if (ch === " " || ch === "," || ch === ":" || ch === ";") {
        start += 1;
        continue;
      }
      if (ch === "." && !(start + 1 < run.length && /\d/.test(run[start + 1]))) {
        start += 1;
        continue;
      }
      break;
    }

    let end = run.length;
    while (end > start) {
      const ch = run[end - 1];
      if (ch === " " || ch === "," || ch === "." || ch === ":" || ch === ";") {
        end -= 1;
        continue;
      }
      if (ch === "!" && !(end >= 2 && /[A-Za-z0-9)\]]/.test(run[end - 2]))) {
        end -= 1;
        continue;
      }
      break;
    }

    const lead = run.slice(0, start);
    const core = run.slice(start, end);
    const trail = run.slice(end);

    if (!isValidInlineMathCandidate(core)) {
      pieces.push({ text: run, wrapped: false });
      continue;
    }

    const normalized = normalizeInlineMathCore(core);
    if (!normalized) {
      pieces.push({ text: run, wrapped: false });
      continue;
    }

    if (lead) pieces.push({ text: lead, wrapped: false });
    pieces.push({ text: `$${normalized}$`, wrapped: true });
    if (trail) pieces.push({ text: trail, wrapped: false });
  }

  let out = "";
  let prevWrapped = false;
  for (const piece of pieces) {
    if (!piece.text) continue;
    if (out.length > 0 && !/\s$/.test(out) && !/^\s/.test(piece.text)) {
      const prevChar = out[out.length - 1];
      const nextChar = piece.text[0];
      if (
        (piece.wrapped && CJK_CHAR_RE.test(prevChar)) ||
        (prevWrapped && CJK_CHAR_RE.test(nextChar))
      ) {
        out += " ";
      }
    }
    out += piece.text;
    prevWrapped = piece.wrapped;
  }
  return out.trim();
}

function needsInlineGap(left: string, right: string): boolean {
  if (!left || !right) return false;
  if (/\s$/.test(left) || /[（([《【「『，。；：！？、]$/.test(left)) return false;
  if (/^\s/.test(right) || /^[）)\]》】」』，。；：！？、,.;:!?]/.test(right)) return false;
  if (left.endsWith("$") || right.startsWith("$")) return true;
  if (/[A-Za-z0-9]$/.test(left) && /^[A-Za-z0-9]/.test(right)) return true;
  return false;
}

export function spliceInlineRecognition(
  existing: string,
  start: number,
  end: number,
  inserted: string,
): { content: string; nextCaret: number } {
  const s = Math.max(0, Math.min(existing.length, Math.min(start, end)));
  const e = Math.max(0, Math.min(existing.length, Math.max(start, end)));
  const chunk = inserted.trim();
  if (!chunk) {
    return { content: existing, nextCaret: s };
  }
  const rawBefore = existing.slice(0, s);
  const rawAfter = existing.slice(e);
  const lead = needsInlineGap(rawBefore, chunk) ? " " : "";
  const trail = needsInlineGap(chunk, rawAfter) ? " " : "";
  return {
    content: rawBefore + lead + chunk + trail + rawAfter,
    nextCaret: rawBefore.length + lead.length + chunk.length,
  };
}

const BEGIN_ENV_RE = /\\begin\{[^}]+\}/g;
const END_ENV_RE = /\\end\{[^}]+\}/g;

function countSubstring(text: string, needle: string): number {
  let count = 0;
  let pos = 0;
  while (pos < text.length) {
    const idx = text.indexOf(needle, pos);
    if (idx < 0) break;
    count += 1;
    pos = idx + needle.length;
  }
  return count;
}

export function splitPastedMathLines(raw: string): string[] {
  const rawLines = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const out: string[] = [];
  let buffer: string[] = [];
  let inDollarBlock = false;
  let bracketDepth = 0;
  let envDepth = 0;

  const flushBuffer = () => {
    if (buffer.length === 0) return;
    if (
      buffer.length >= 3 &&
      buffer[0].trim() === "$$" &&
      buffer[buffer.length - 1].trim() === "$$"
    ) {
      const innerNonEmpty = buffer
        .slice(1, -1)
        .map((item) => item.trim())
        .filter(Boolean);
      if (innerNonEmpty.length === 1) {
        out.push(`$$${innerNonEmpty[0]}$$`);
        buffer = [];
        return;
      }
    }
    const joined = buffer.join("\n").trim();
    if (joined) out.push(joined);
    buffer = [];
  };

  for (const rawLine of rawLines) {
    const wasInBlock = inDollarBlock || bracketDepth > 0 || envDepth > 0;
    const trimmed = rawLine.trim();
    if (!wasInBlock && !trimmed) continue;

    if (countSubstring(rawLine, "$$") % 2 === 1) {
      inDollarBlock = !inDollarBlock;
    }
    bracketDepth = Math.max(
      0,
      bracketDepth + countSubstring(rawLine, "\\[") - countSubstring(rawLine, "\\]"),
    );
    const beginCount = rawLine.match(BEGIN_ENV_RE)?.length ?? 0;
    const endCount = rawLine.match(END_ENV_RE)?.length ?? 0;
    envDepth = Math.max(0, envDepth + beginCount - endCount);

    const nowInBlock = inDollarBlock || bracketDepth > 0 || envDepth > 0;
    if (wasInBlock || nowInBlock) {
      buffer.push(rawLine.trimEnd());
      if (!nowInBlock) {
        flushBuffer();
      }
    } else {
      out.push(trimmed);
    }
  }

  flushBuffer();
  return out;
}
