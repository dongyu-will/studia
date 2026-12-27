import { createSignal } from "solid-js";
import { useStudia } from "studia-ui";
import {
  analyzeStrokeGeometry,
  chooseDualRecognitionResult,
  HandwritingDocument,
  splitInkIntoLines,
  strokesToPointTuples,
  type HandwritingRecognizer,
  type HandwritingTextLine,
} from "studia-ui/handwriting";
import { t } from "./language";

const DEMO_PAIRS = [
  {
    mathRaw: "f'(x) = 2x",
    mathFormatted: "$f'(x) = 2x$",
    zhText: "由求导法则得",
  },
  {
    mathRaw: "\\int_a^b f(x)\\,dx",
    mathFormatted: "$$\\int_a^b f(x)\\,dx$$",
    zhText: "两边积分可得",
  },
  {
    mathRaw: "S_2 < S_1 < S_3",
    mathFormatted: "$S_2 < S_1 < S_3$",
    zhText: "因此选 B",
  },
] as const;

export function HandwritingDocumentExample() {
  const studia = useStudia();
  const [lines, setLines] = createSignal<HandwritingTextLine[]>([
    {
      id: "demo-1",
      content: t(
        "Given $f'(x) < 0$, for $a < x < b$ we have $f(x) > f(b)$.",
        "由 $f'(x) < 0$，对 $a < x < b$ 有 $f(x) > f(b)$。",
      ),
      source: "manual",
    },
    {
      id: "demo-2",
      content: "$$S_1 > \\int_a^b f(b)\\,dx = f(b)(b-a) = S_2$$",
      source: "handwriting",
    },
  ]);
  const [notice, setNotice] = createSignal<string | null>(null);
  let pairIdx = 0;

  const demoRecognizer: HandwritingRecognizer = {
    async recognize(strokes, { signal, inputMode }) {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 260);
        signal?.addEventListener(
          "abort",
          () => {
            clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
          },
          { once: true },
        );
      });
      const bands = splitInkIntoLines(strokes);
      return {
        lines: bands.map((band) => {
          const pair = DEMO_PAIRS[pairIdx % DEMO_PAIRS.length];
          pairIdx += 1;
          const geometry = analyzeStrokeGeometry(strokesToPointTuples(band));
          const choice = chooseDualRecognitionResult({
            inputMode,
            geometry,
            math: {
              raw: pair.mathRaw,
              formatted: pair.mathFormatted,
              confidence: 0.91,
            },
            zh: {
              text: pair.zhText,
              confidence: 0.89,
            },
          });
          return { strokes: band, choice };
        }),
        durationMs: 260,
      };
    },
  };

  return (
    <div class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-st-muted">
        <span>
          {t(
            "Zero-download mock recognizer: sketch below to test auto-commit, alternate switching, inline editing, undo/redo, and pad collapse.",
            "内置零下载演示识别器：在下方手写即可体验停笔自动转换、备选互切、行内编辑、撤销重做与手写区收起。",
          )}
        </span>
        {notice() ? <span class="text-st-accent-text">{notice()}</span> : null}
      </div>

      <div class="flex h-[460px] flex-col overflow-hidden rounded-xl border border-st-separator bg-st-surface">
        <HandwritingDocument
          documentKey="playground-demo"
          lines={lines()}
          onLinesChange={setLines}
          recognizer={demoRecognizer}
          theme={studia.theme()}
          onNotice={(msg) => setNotice(msg)}
          renderLine={(line) => {
            const trimmed = line.content.trim();
            const isDisplay = trimmed.startsWith("$$") && trimmed.endsWith("$$");
            return (
              <p
                class={[
                  "m-0 whitespace-pre-wrap text-sm leading-relaxed text-st-foreground",
                  isDisplay ? "py-1 text-center font-mono text-xs text-st-accent-text" : "",
                ]}
              >
                {line.content}
              </p>
            );
          }}
          labels={{
            paperAriaLabel: t("Handwritten document", "手写文本纸面"),
            emptyTitle: t(
              "Write your steps here, or sketch in the pad below…",
              "写下你的解题步骤，或在下方手写公式与文字…",
            ),
            emptySubtitle: t(
              "Auto-converts after pause · Enter splits · Backspace merges",
              "停笔自动转换 · Enter 拆行 · 行首 Backspace 合并",
            ),
            appendAriaLabel: t("Continue writing at end", "在末尾继续输入"),
            editorAriaLabel: t("Edit step", "编辑步骤"),
            editorPlaceholder: t("Type text or $LaTeX$ formula…", "输入文字或 $LaTeX$ 公式…"),
            inlineDisplay: t("Inline", "行内"),
            blockDisplay: t("Display", "居中"),
            toInlineAriaLabel: t("Switch to inline math", "转为行内公式"),
            toBlockAriaLabel: t("Switch to display math", "居中展示公式"),
            switchToZh: t("Text", "切中文"),
            switchToMath: t("Math", "切公式"),
            switchToZhAriaLabel: t("Switch to text candidate", "切换为中文识别结果"),
            switchToMathAriaLabel: t("Switch to formula candidate", "切换为公式识别结果"),
            revertInk: t("Restore strokes to pad", "还原笔迹到手写区"),
            deleteLine: t("Delete line", "删除这一行"),
            recognizing: t("Recognizing…", "识别中…"),
            recognizingInline: t("Inserting…", "识别并插入中…"),
            retry: t("Retry", "重试"),
            putBack: t("Put back", "放回"),
            dismissJob: t("Dismiss job", "移除此任务"),
            inputModeAriaLabel: t("Recognition mode", "手写识别模式"),
            inputModeAuto: t("Auto", "自动"),
            inputModeMath: t("Math", "公式"),
            inputModeZh: t("Text", "中文"),
            undoStroke: t("Undo stroke", "撤销上一笔"),
            clearPad: t("Clear pad", "清空手写区"),
            convert: t("Convert", "转换"),
            newLine: t("New line", "换行"),
            insertAtCursor: t("Insert", "插到光标"),
            appendInline: t("Append", "续写同行"),
            resetPadView: t("Reset view", "回到起点"),
            padAriaLabel: t("Handwriting input pad", "手写公式输入区"),
            padEmptyHint: t(
              "Write a formula or text (extends right automatically)",
              "在此手写公式或文字（长式子自动向右延展）",
            ),
            padEmptyHintInline: t(
              "Write here to insert at the cursor above",
              "在此手写公式或文字，自动插到上方光标处",
            ),
            undoText: t("Undo", "撤销"),
            redoText: t("Redo", "重做"),
            clearAll: t("Clear all text", "清空当前页文本"),
            padToggle: t("Write", "手写"),
            expandPad: t("Show writing pad", "展开手写区"),
            collapsePad: t("Hide writing pad", "收起手写区"),
          }}
        />
      </div>
    </div>
  );
}
