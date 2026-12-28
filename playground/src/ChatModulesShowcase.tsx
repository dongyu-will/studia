import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import {
  Button,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "studia-ui";
import { MetricCard, TrendCard } from "studia-ui/cards";
import "studia-ui/cards.css";
import "studia-ui/chat.css";
import {
  ChatAgentPlan,
  ChatApprovalCard,
  ChatAssistantMessage,
  ChatAttachmentList,
  ChatComposer,
  ChatContextMeter,
  ChatDataTable,
  ChatElicitationForm,
  ChatFollowUpSuggestions,
  ChatOptionList,
  ChatQuotePreview,
  ChatSources,
  ChatTokenComposer,
  ChatToolGroup,
  ChatUserMessage,
  type ChatApprovalSeverity,
  type ChatApprovalState,
  type ChatAttachmentItem,
  type ChatContextMeterVariant,
  type ChatDataTableColumn,
  type ChatElicitationState,
  type ChatElicitationValues,
  type ChatPlanStep,
  type ChatSourceItem,
  type ChatToolCallItem,
  type TokenInputController,
  type TriggerDefinition,
} from "studia-ui/chat";
import { t } from "./language";

export function ChatComposerExample() {
  const [draft, setDraft] = createSignal("");
  const [model, setModel] = createSignal("studia-pro");
  const [meterVariant, setMeterVariant] = createSignal<ChatContextMeterVariant>("ring");
  const [usagePreset, setUsagePreset] = createSignal<"normal" | "warning" | "danger">("normal");
  const [showQuote, setShowQuote] = createSignal(true);
  const [lastSent, setLastSent] = createSignal<string | null>(null);
  const [attachments, setAttachments] = createSignal<ChatAttachmentItem[]>([
    {
      id: "att-1",
      name: "calculus-notes.pdf",
      kind: "file",
      sizeLabel: "1.4 MB",
      status: "ready",
    },
    {
      id: "att-2",
      name: "limit-proof.ts",
      kind: "code",
      sizeLabel: "4.2 KB",
      status: "uploading",
      progress: 64,
    },
    {
      id: "att-3",
      name: "board-photo.png",
      kind: "image",
      status: "error",
    },
  ]);

  const displayAttachments = createMemo<ChatAttachmentItem[]>(() =>
    attachments().map((item) =>
      item.id === "att-3" && item.status === "error" && !item.errorMessage
        ? { ...item, errorMessage: t("Network timeout", "网络超时") }
        : item,
    ),
  );

  let composerCtrl: TokenInputController | undefined;
  let attachSeq = 3;

  const modelOptions = createMemo(() => [
    { value: "studia-fast", label: t("Studia Fast · 32k", "快速模型 · 32k") },
    { value: "studia-pro", label: t("Studia Pro · 128k", "进阶模型 · 128k") },
    { value: "studia-reasoner", label: t("Reasoner · 200k", "深度推理 · 200k") },
  ]);

  const triggers = createMemo<TriggerDefinition<string>[]>(() => [
    {
      char: "@",
      boundary: "word",
      items: [
        { value: "syllabus", label: t("Syllabus", "考纲文档"), keywords: ["doc", "syllabus"] },
        { value: "mistakes", label: t("Mistake log", "错题本"), keywords: ["error", "mistakes"] },
        { value: "search", label: t("Web search", "联网检索"), keywords: ["web", "search"] },
      ],
      insert: (item) => ({ type: "token", value: item.value, label: `@${item.label}` }),
    },
    {
      char: "/",
      boundary: "word",
      items: [
        { value: "summarize", label: t("/summarize", "/要点总结"), keywords: ["sum", "总结"] },
        { value: "table", label: t("/table", "/生成对比表"), keywords: ["table", "表格"] },
        { value: "quiz", label: t("/quiz", "/变式练习"), keywords: ["quiz", "练习"] },
      ],
      insert: (item) =>
        item.value === "summarize"
          ? t("Summarize the attached notes into 3 bullets.", "将附件笔记总结为 3 条核心要点。")
          : item.value === "table"
            ? t("Compare these methods in a concise table.", "用简洁对比表整理这几种方法。")
            : t("Generate 2 follow-up practice questions.", "生成 2 道同类型变式练习题。"),
    },
  ]);

  const usedTokens = createMemo(() => {
    if (usagePreset() === "danger") return 118_400;
    if (usagePreset() === "warning") return 98_500;
    return 46_200;
  });

  const breakdown = createMemo(() => [
    { id: "sys", label: t("System prompt", "系统提示词"), tokens: 4_200, tone: "indigo" as const },
    { id: "files", label: t("Attachments", "附件内容"), tokens: 18_000, tone: "teal" as const },
    {
      id: "hist",
      label: t("Conversation", "对话上下文"),
      tokens: Math.max(0, usedTokens() - 22_200),
      tone: "accent" as const,
    },
  ]);

  function addFiles(files: File[]) {
    const added = files.map((file) => {
      attachSeq += 1;
      const isImage = file.type.startsWith("image/");
      return {
        id: `att-${attachSeq}`,
        name: file.name,
        kind: isImage ? ("image" as const) : ("file" as const),
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        status: "ready" as const,
      };
    });
    setAttachments((prev) => [...prev, ...added]);
  }

  function retryAttachment(id: string) {
    setAttachments((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "ready", errorMessage: undefined, sizeLabel: "840 KB" }
          : item,
      ),
    );
  }

  function handleSend(text?: string) {
    const payload = (text ?? draft()).trim();
    if (!payload && attachments().length === 0) return;
    setLastSent(payload || t("Sent with attachments", "仅发送附件"));
    setDraft("");
    setShowQuote(false);
  }

  return (
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <SegmentedControl<ChatContextMeterVariant>
            aria-label={t("Context meter style", "上下文指示样式")}
            value={meterVariant()}
            onValueChange={(next) => {
              if (next) setMeterVariant(next);
            }}
          >
            <SegmentedControlItem value="ring">{t("Ring", "圆环")}</SegmentedControlItem>
            <SegmentedControlItem value="bar">{t("Bar", "进度条")}</SegmentedControlItem>
            <SegmentedControlItem value="text">{t("Text", "数值")}</SegmentedControlItem>
          </SegmentedControl>

          <SegmentedControl<"normal" | "warning" | "danger">
            aria-label={t("Context usage preset", "上下文占用预设")}
            value={usagePreset()}
            onValueChange={(next) => {
              if (next) setUsagePreset(next);
            }}
          >
            <SegmentedControlItem value="normal">36%</SegmentedControlItem>
            <SegmentedControlItem value="warning">77%</SegmentedControlItem>
            <SegmentedControlItem value="danger">93%</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <Button size="xs" variant="secondary" onClick={() => setShowQuote((v) => !v)}>
          {showQuote() ? t("Hide quote", "隐藏引用") : t("Show quote", "显示引用")}
        </Button>
      </div>

      <ChatComposer
        variant="page"
        accept={["image/*", ".pdf", ".md", ".txt", ".ts"]}
        onFiles={addFiles}
        canSubmit={Boolean(draft().trim() || attachments().length > 0)}
        onSend={() => handleSend()}
        sendLabel={t("Send message", "发送消息")}
        header={
          <div class="flex flex-col gap-2">
            <Show when={showQuote()}>
              <ChatQuotePreview
                variant="page"
                label={t("Quote: ", "引用：")}
                clearLabel={t("Remove quote", "移除引用")}
                quote={t(
                  "Use @ to attach context references or / for slash commands.",
                  "输入 @ 引用资料上下文，或输入 / 呼出斜杠指令菜单。",
                )}
                onClear={() => setShowQuote(false)}
              />
            </Show>
            <ChatAttachmentList
              items={displayAttachments()}
              variant="composer"
              onRemove={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))}
              onRetry={retryAttachment}
              removeLabel={(name) => t(`Remove ${name}`, `移除附件 ${name}`)}
              retryLabel={(name) => t(`Retry ${name}`, `重试上传 ${name}`)}
            />
          </div>
        }
        toolbarStart={
          <div class="flex flex-wrap items-center gap-1.5">
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setDraft((prev) => `${prev}${prev.endsWith(" ") || !prev ? "" : " "}@`);
                composerCtrl?.focus();
              }}
            >
              @
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setDraft((prev) => `${prev}${prev.endsWith(" ") || !prev ? "" : " "}/`);
                composerCtrl?.focus();
              }}
            >
              /
            </Button>
            <Select
              items={modelOptions()}
              value={model()}
              onValueChange={(next) => {
                if (typeof next === "string") setModel(next);
              }}
            >
              <SelectTrigger aria-label={t("Select model", "选择模型")} class="h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <For each={modelOptions()}>
                  {(opt) => <SelectItem value={opt.value}>{opt.label}</SelectItem>}
                </For>
              </SelectContent>
            </Select>
          </div>
        }
        toolbarEnd={
          <ChatContextMeter
            variant={meterVariant()}
            usedTokens={usedTokens()}
            maxTokens={128_000}
            label={t("Context window", "上下文用量")}
            remainingLabel={t("Remaining", "剩余可用")}
            breakdown={breakdown()}
          />
        }
      >
        <ChatTokenComposer
          value={draft()}
          onValueChange={setDraft}
          onSubmit={(text) => handleSend(text)}
          triggers={triggers()}
          variant="page"
          ariaLabel={t("Rich chat composer", "富文本消息输入框")}
          placeholder={t(
            "Type @ to mention, / for commands, or drop files here…",
            "输入 @ 提及资料，输入 / 呼出指令，或直接拖拽文件到此…",
          )}
          onControllerReady={(ctrl) => {
            composerCtrl = ctrl;
          }}
        />
      </ChatComposer>

      <Show when={lastSent()}>
        {(sent) => (
          <ChatUserMessage
            variant="page"
            content={sent()}
            contextLabel={modelOptions().find((m) => m.value === model())?.label}
            attachments={
              <ChatAttachmentList
                variant="message"
                items={attachments().filter((item) => item.status === "ready")}
              />
            }
          />
        )}
      </Show>
    </div>
  );
}

export function ChatReasoningToolsExample() {
  const [phase, setPhase] = createSignal<0 | 1 | 2>(2);
  let timer1: ReturnType<typeof setTimeout> | undefined;
  let timer2: ReturnType<typeof setTimeout> | undefined;

  function clearTimers() {
    if (timer1 !== undefined) clearTimeout(timer1);
    if (timer2 !== undefined) clearTimeout(timer2);
    timer1 = undefined;
    timer2 = undefined;
  }

  onCleanup(clearTimers);

  function replayRun() {
    clearTimers();
    setPhase(0);
    timer1 = setTimeout(() => setPhase(1), 650);
    timer2 = setTimeout(() => setPhase(2), 1400);
  }

  const planSteps = createMemo<ChatPlanStep[]>(() => [
    {
      id: "p1",
      title: t("Parse problem constraints", "解析题目条件与范围"),
      detail: t("Check continuity on [0, π] and boundary sign.", "核查 [0, π] 连续性与端点符号。"),
      status: phase() === 0 ? "in_progress" : "completed",
    },
    {
      id: "p2",
      title: t("Query theorem & counterexample index", "检索定理与反例库"),
      status: phase() === 0 ? "pending" : phase() === 1 ? "in_progress" : "completed",
    },
    {
      id: "p3",
      title: t("Synthesize verified explanation", "整理可追溯结论与引用"),
      status: phase() < 2 ? "pending" : "completed",
    },
  ]);

  const tools = createMemo<ChatToolCallItem[]>(() => [
    {
      id: "t1",
      name: "search_syllabus",
      title: t("Search syllabus index", "检索考纲索引"),
      status: phase() === 0 ? "running" : "complete",
      summary: phase() === 0 ? undefined : t("3 passages", "3 条片段"),
      durationMs: phase() === 0 ? undefined : 182,
      args: { query: "Taylor remainder Peano form", limit: 3 },
      result: { matched: 3, topScore: 0.94 },
    },
    {
      id: "t2",
      name: "verify_symbolic",
      title: t("Symbolic limit check", "符号极限验算"),
      status: phase() < 2 ? "running" : "complete",
      summary: phase() < 2 ? undefined : "-1/6",
      durationMs: phase() < 2 ? undefined : 410,
      args: { expr: "(sin(x) - x) / x^3", point: 0 },
      result: { limit: "-1/6", exact: true },
    },
    {
      id: "t3",
      name: "fetch_remote_note",
      title: t("Sync external note", "同步外部笔记"),
      status: "error",
      durationMs: 1200,
      args: { noteId: "ext-404" },
      error: t("404 Not Found: remote attachment expired.", "404 未找到：远端笔记链接已过期。"),
    },
  ]);

  const sources = createMemo<ChatSourceItem[]>(() => [
    {
      id: "src-1",
      title: t("Calculus Notes · Chapter 3", "高等数学笔记 · 第 3 章"),
      domain: "docs.studia.dev",
      url: "https://dongyu-will.github.io/studia/",
      snippet: t(
        "Use Peano remainder when cancelling identical leading-order infinitesimals.",
        "同类无穷小相消时，应展开至首个非零主部并保留佩亚诺余项。",
      ),
    },
    {
      id: "src-2",
      title: t("SolidJS 2 Reference", "SolidJS 2 官方文档"),
      domain: "docs.solidjs.com",
      url: "https://docs.solidjs.com",
      snippet: t(
        "Keep reactive reads inside JSX, createMemo, or two-argument createEffect.",
        "响应式读取保持在 JSX、createMemo 或双参数 createEffect 内。",
      ),
    },
  ]);

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs text-st-muted">
          {t(
            "Inspect live tool status transitions, expandable JSON traces, and sanitized citations.",
            "查看执行计划、工具组状态切换、可展开参数输出与安全引用来源。",
          )}
        </span>
        <Button size="sm" variant="secondary" onClick={replayRun}>
          {t("Replay agent run", "回放执行过程")}
        </Button>
      </div>

      <ChatAgentPlan
        title={t("Execution plan", "执行计划")}
        description={t("3-step reasoning & verification pipeline", "3 步推导与核验流程")}
        steps={planSteps()}
      />

      <ChatAssistantMessage
        variant="page"
        messageId="reason-demo"
        streaming={phase() < 2}
        hasContent={phase() === 2}
        reasoning={t(
          "Step 1: confirm numerator cancels at order 1.\nStep 2: expand sin(x) to order 3 to capture -x³/6.\nStep 3: note the failed remote note fetch so the user knows only local references were used.",
          "第 1 步：确认分子一阶项相消。\n第 2 步：对 sin(x) 展开至三阶捕获 -x³/6。\n第 3 步：保留外部笔记同步失败提示，确保结论可追溯。",
        )}
        reasoningLabel={t("Reasoning trace", "思考过程")}
        thinkingLabel={t("Reasoning…", "深度思考中…")}
        tools={
          <ChatToolGroup
            tools={tools()}
            defaultOpen
            label={(s) =>
              s.running > 0
                ? t(
                    `Running ${s.running}/${s.total} tools…`,
                    `正在执行 ${s.running}/${s.total} 项工具…`,
                  )
                : s.failed > 0
                  ? t(
                      `${s.total} tools (${s.failed} failed)`,
                      `已执行 ${s.total} 项工具（${s.failed} 项失败）`,
                    )
                  : t(`Completed ${s.total} tools`, `已调用 ${s.total} 项工具`)
            }
          />
        }
        sources={
          <div class="flex flex-col gap-2">
            <ChatSources
              variant="collapsible"
              defaultOpen
              sources={sources()}
              label={(n) => t(`Sources · ${n}`, `引用来源 · ${n}`)}
            />
            <ChatSources variant="chips" sources={sources()} />
          </div>
        }
        copyLabel={t("Copy reply", "复制回复")}
        onCopy={() => {}}
      >
        <p class="whitespace-pre-wrap break-words">
          {t(
            "Verified result: the leading term is -x³/6. The external note sync failed (404), so the answer cites the two available references below.",
            "已核验主部为 -x³/6；由于外部笔记同步返回 404，本条回答仅引用下方两条可用来源。",
          )}
        </p>
      </ChatAssistantMessage>
    </div>
  );
}

export function ChatActionsExample() {
  const [severity, setSeverity] = createSignal<ChatApprovalSeverity>("warning");
  const [approvalState, setApprovalState] = createSignal<ChatApprovalState>("pending");
  const [singleChoice, setSingleChoice] = createSignal<readonly string[] | undefined>(undefined);
  const [multiChoice, setMultiChoice] = createSignal<readonly string[] | undefined>(undefined);
  const [elicitState, setElicitState] = createSignal<ChatElicitationState>("pending");
  const [elicitResult, setElicitResult] = createSignal<ChatElicitationValues | undefined>(
    undefined,
  );

  function resetAll() {
    setApprovalState("pending");
    setSingleChoice(undefined);
    setMultiChoice(undefined);
    setElicitState("pending");
    setElicitResult(undefined);
  }

  return (
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<ChatApprovalSeverity>
          aria-label={t("Approval severity", "审批风险级别")}
          value={severity()}
          onValueChange={(next) => {
            if (next) setSeverity(next);
          }}
        >
          <SegmentedControlItem value="default">{t("Default", "常规")}</SegmentedControlItem>
          <SegmentedControlItem value="warning">{t("Warning", "警示")}</SegmentedControlItem>
          <SegmentedControlItem value="destructive">
            {t("Destructive", "高危")}
          </SegmentedControlItem>
        </SegmentedControl>
        <Button size="xs" variant="secondary" onClick={resetAll}>
          {t("Reset receipts", "重置回执")}
        </Button>
      </div>

      <ChatApprovalCard
        title={t("Delete outdated cache snapshots", "清理过期缓存快照")}
        description={t(
          "The agent requests permission before removing 14 cached artifacts.",
          "在删除 14 份过期构建缓存前，需要你的明确确认。",
        )}
        command="rm -rf .cache/preview-snapshots/*"
        details={[
          { label: t("Scope", "作用范围"), value: ".cache/preview-snapshots", mono: true },
          { label: t("Reclaimable", "预计释放"), value: "184 MB" },
        ]}
        severity={severity()}
        state={approvalState()}
        onDecision={(decision) => {
          setApprovalState(decision);
        }}
        approveLabel={t("Approve", "允许执行")}
        denyLabel={t("Deny", "拒绝")}
        approvedLabel={t("Approved", "已允许")}
        deniedLabel={t("Denied", "已拒绝")}
      />

      <div class="grid gap-4 md:grid-cols-2">
        <ChatOptionList
          title={t("Preferred explanation depth", "选择偏好的讲解深度")}
          description={t(
            "Single selection with confirmation.",
            "键盘方向键切换，确认后收起为回执。",
          )}
          options={[
            {
              value: "concise",
              label: t("Concise summary", "精简结论"),
              badge: t("Fast", "快速"),
            },
            {
              value: "stepwise",
              label: t("Step-by-step derivation", "分步推导"),
              description: t("Includes every algebraic step.", "保留关键变形与依据。"),
            },
            {
              value: "rigorous",
              label: t("Formal proof", "严谨证明"),
              description: t("ε-δ bounds and edge cases.", "补全边界与存在性论证。"),
            },
          ]}
          submittedValues={singleChoice()}
          onSubmit={(vals) => setSingleChoice(vals)}
          confirmLabel={t("Confirm", "确认选择")}
          receiptLabel={t("Saved", "已选择")}
        />

        <ChatOptionList
          multiple
          title={t("Topics to include in review", "勾选需要纳入复习的专题")}
          description={t("Multiple selection collapses into pills.", "多选提交后折叠为已选标签。")}
          options={[
            { value: "limits", label: t("Limits & Taylor", "极限与泰勒") },
            { value: "integrals", label: t("Improper integrals", "反常积分") },
            { value: "series", label: t("Power series", "幂级数收敛域") },
          ]}
          submittedValues={multiChoice()}
          onSubmit={(vals) => setMultiChoice(vals)}
          confirmLabel={t("Confirm", "确认选择")}
          receiptLabel={t("Saved", "已选择")}
        />
      </div>

      <ChatElicitationForm
        title={t("Configure study export", "补充导出参数")}
        description={t(
          "The tool paused to collect required fields before generating the PDF.",
          "工具调用已暂停，补充必填项后将继续生成导出文件。",
        )}
        sourceLabel="MCP"
        state={elicitState()}
        submittedValues={elicitResult()}
        onSubmit={(vals) => {
          setElicitResult(vals);
          setElicitState("submitted");
        }}
        onDecline={() => setElicitState("declined")}
        submitLabel={t("Submit & continue", "提交并继续")}
        declineLabel={t("Skip", "跳过")}
        submittedLabel={t("Submitted", "已提交")}
        declinedLabel={t("Declined", "已跳过")}
        requiredErrorLabel={t("This field is required", "请填写此项")}
        fields={[
          {
            name: "title",
            label: t("Document title", "文档标题"),
            type: "text",
            required: true,
            placeholder: t("e.g. Week 4 Summary", "例如：第 4 周复习总结"),
          },
          {
            name: "pages",
            label: t("Target page limit", "目标页数上限"),
            type: "number",
            defaultValue: 8,
          },
          {
            name: "layout",
            label: t("Paper layout", "排版样式"),
            type: "select",
            defaultValue: "compact",
            options: [
              { value: "compact", label: t("Compact 2-column", "紧凑双栏") },
              { value: "reading", label: t("Single reading column", "单栏阅读") },
            ],
          },
          {
            name: "includeNotes",
            label: t("Include margin notes", "包含批注与错因"),
            type: "boolean",
            defaultValue: true,
          },
        ]}
      />
    </div>
  );
}

interface BenchmarkRow extends Record<string, unknown> {
  id: string;
  model: string;
  latencyMs: number;
  accuracy: number;
  costPer1k: number;
}

export function ChatGenerativeUiExample() {
  const [selectedPrompt, setSelectedPrompt] = createSignal<string | null>(null);

  const columns = createMemo<ChatDataTableColumn<BenchmarkRow>[]>(() => [
    { key: "model", label: t("Model", "模型"), sortable: true },
    {
      key: "accuracy",
      label: t("Accuracy", "准确率"),
      numeric: true,
      sortable: true,
      render: (val) => `${val}%`,
    },
    {
      key: "latencyMs",
      label: t("Latency", "耗时"),
      numeric: true,
      sortable: true,
      render: (val) => `${val} ms`,
    },
    {
      key: "costPer1k",
      label: t("Cost / 1k", "每千次成本"),
      numeric: true,
      sortable: true,
      render: (val) => `$${Number(val).toFixed(2)}`,
    },
  ]);

  const rows: BenchmarkRow[] = [
    { id: "r1", model: "Studia Fast", latencyMs: 320, accuracy: 88.4, costPer1k: 0.45 },
    { id: "r2", model: "Studia Pro", latencyMs: 680, accuracy: 94.2, costPer1k: 1.8 },
    { id: "r3", model: "Reasoner Max", latencyMs: 1420, accuracy: 96.8, costPer1k: 4.1 },
    { id: "r4", model: "Edge Mini", latencyMs: 185, accuracy: 81.9, costPer1k: 0.18 },
  ];

  const sources = createMemo<ChatSourceItem[]>(() => [
    {
      id: "bench-1",
      title: t("Internal eval suite v2.4", "内部评测集 v2.4"),
      domain: "studia-evals",
      snippet: t(
        "Measured across 1,200 math & reasoning prompts at temperature 0.",
        "基于 1,200 道数学与推理基准样本（temperature=0）统计。",
      ),
    },
  ]);

  return (
    <div class="flex flex-col gap-4">
      <ChatAssistantMessage
        variant="page"
        messageId="gen-ui-demo"
        hasContent
        copyLabel={t("Copy summary", "复制摘要")}
        onCopy={() => {}}
        blocks={
          <div class="mt-3 flex flex-col gap-3">
            <div class="grid gap-3 sm:grid-cols-2">
              <MetricCard
                title={t("Best accuracy", "最高准确率")}
                value="96.8"
                unit="%"
                tone="success"
                caption={t("Reasoner Max · 1,200 evals", "Reasoner Max · 1,200 样本")}
              />
              <TrendCard
                title={t("Weekly eval pass rate", "本周评测通过率")}
                value="94.2"
                unit="%"
                delta="+3.6%"
                deltaTone="success"
                kind="bar"
                points={[
                  { label: "Mon", value: 89 },
                  { label: "Tue", value: 91 },
                  { label: "Wed", value: 90.5 },
                  { label: "Thu", value: 92.8 },
                  { label: "Fri", value: 94.2 },
                ]}
              />
            </div>

            <ChatDataTable
              caption={t("Model evaluation breakdown", "模型评测明细")}
              columns={columns()}
              rows={rows}
              rowKey={(row) => row.id}
              defaultSort={{ key: "accuracy", direction: "desc" }}
              footer={t(
                "Click column headers to sort. Narrow containers stack rows into labeled cards.",
                "点击表头可切换升序/降序；窄容器内自动折行显示为卡片。",
              )}
            />
          </div>
        }
        sources={
          <ChatSources
            variant="chips"
            sources={sources()}
            label={(n) => t(`Sources · ${n}`, `引用来源 · ${n}`)}
          />
        }
        followUps={
          <ChatFollowUpSuggestions
            label={t("Follow-up suggestions", "后续追问建议")}
            items={[
              t("Filter under 700 ms", "筛选 700 ms 以内模型"),
              t("Compare cost-efficiency", "分析性价比最高方案"),
            ]}
            onSelect={(prompt) => setSelectedPrompt(prompt)}
          />
        }
      >
        <p class="whitespace-pre-wrap break-words">
          {t(
            "Here is the structured comparison across latency, accuracy, and cost composed directly from studia-ui/cards and ChatDataTable.",
            "以下是组合 studia-ui/cards 与 ChatDataTable 渲染的结构化模型评测结果：",
          )}
        </p>
      </ChatAssistantMessage>

      <Show when={selectedPrompt()}>
        {(prompt) => (
          <ChatUserMessage
            variant="page"
            content={prompt()}
            contextLabel={t("Follow-up sent", "已触发追问")}
          />
        )}
      </Show>
    </div>
  );
}
