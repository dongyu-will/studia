import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "studia-ui";
import { AiSettingsSection, createAiServiceStore } from "studia-ui/ai";
import "studia-ui/chat.css";
import {
  ChatAssistantMessage,
  ChatBranchPicker,
  ChatComposer,
  ChatFloatingDock,
  ChatFollowUpSuggestions,
  ChatInlinePanel,
  ChatInlinePromptsDialog,
  ChatPageLayout,
  ChatQuotePreview,
  ChatSessionList,
  ChatStarterGrid,
  ChatThread,
  ChatTokenComposer,
  ChatUserMessage,
  createChatStickToBottom,
  createInlinePromptsStore,
  type ChatInlinePresetItem,
  type ChatSessionListItem,
  type TriggerDefinition,
} from "studia-ui/chat";
import { CopyIcon, PlusIcon, ThumbsUpIcon, LightbulbIcon, MistakesIcon } from "studia-ui/icons";
import {
  ChatActionsExample,
  ChatComposerExample,
  ChatGenerativeUiExample,
  ChatReasoningToolsExample,
} from "./ChatModulesShowcase";
import { t } from "./language";

interface AssistantBranch {
  id: string;
  content: string;
  reasoning?: string;
}

interface DemoMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  liked?: boolean;
  quote?: string;
  branches?: AssistantBranch[];
  activeBranch?: number;
  streaming?: boolean;
}

interface DemoSession extends ChatSessionListItem {
  titleKey?: "s1" | "s2";
}

function createSampleMessages(): DemoMessage[] {
  return [
    {
      id: "u1",
      role: "user",
      content: "sin(x) - x 在 x→0 时等价于什么？",
    },
    {
      id: "a1",
      role: "assistant",
      content: "",
      activeBranch: 0,
      branches: [
        {
          id: "a1-b1",
          reasoning: "对 sin(x) 做三阶泰勒展开得到 x - x³/6 + o(x³)。",
          content: "在 x → 0 时，sin(x) - x ~ -x³/6；直接用一阶等价代换会相消导致精度丢失。",
        },
        {
          id: "a1-b2",
          reasoning: "用洛必达法则对 (sin(x) - x) / x³ 连续求导三次验算。",
          content:
            "洛必达验算：(sin x - x)/x³ → (cos x - 1)/(3x²) → (-sin x)/(6x) → -1/6，因此主部为 -x³/6。",
        },
      ],
    },
  ];
}

function activeBranchOf(msg: DemoMessage): AssistantBranch {
  const list = msg.branches;
  if (!list || list.length === 0) {
    return { id: msg.id, content: msg.content, reasoning: msg.reasoning };
  }
  const idx = Math.min(Math.max(0, msg.activeBranch ?? 0), list.length - 1);
  return list[idx]!;
}

export function ChatSuiteExample() {
  const slashTriggers = createMemo<TriggerDefinition<string>[]>(() => [
    {
      char: "/",
      boundary: "word",
      items: [
        {
          type: "group",
          label: t("Help", "解题辅助"),
          items: [
            { value: "hint", label: t("Hint", "思路提示"), keywords: ["hint", "思路"] },
            { value: "pitfall", label: t("Pitfalls", "易错排查"), keywords: ["pitfall", "易错"] },
          ],
        },
      ],
      renderIcon: (value) =>
        value === "hint" ? <LightbulbIcon class="size-4" /> : <MistakesIcon class="size-4" />,
      insert: (item) =>
        item.value === "hint"
          ? t("Give me a non-spoiler starting hint.", "先不要给答案，给我一个切入提示。")
          : t("List the most common edge cases here.", "帮我排查这道题的常见易错点。"),
    },
  ]);

  const [sessions, setSessions] = createSignal<DemoSession[]>([
    {
      id: "s1",
      titleKey: "s1",
      title: "",
      pinned: true,
      updatedAt: 20,
      searchText: "limit taylor",
    },
    {
      id: "s2",
      titleKey: "s2",
      title: "",
      updatedAt: 10,
      searchText: "integral parts",
    },
  ]);

  const displaySessions = createMemo<ChatSessionListItem[]>(() =>
    sessions().map((item) => {
      if (item.titleKey === "s1") {
        return {
          ...item,
          title: t("Taylor expansion & infinitesimals", "泰勒展开与等价无穷小"),
        };
      }
      if (item.titleKey === "s2") {
        return {
          ...item,
          title: t("Integration by parts patterns", "分部积分常见题型"),
        };
      }
      return item;
    }),
  );
  const [activeSessionId, setActiveSessionId] = createSignal<string | null>("s1");
  const [messages, setMessages] = createSignal<DemoMessage[]>(createSampleMessages());
  const [draft, setDraft] = createSignal("");
  const [pendingQuote, setPendingQuote] = createSignal<string | null>(null);
  const [dockOpen, setDockOpen] = createSignal(false);
  const [copiedId, setCopiedId] = createSignal<string | null>(null);
  const [streamingMsgId, setStreamingMsgId] = createSignal<string | null>(null);
  const [inlineMessages, setInlineMessages] = createSignal<DemoMessage[]>([]);
  const [inlineDraft, setInlineDraft] = createSignal("");
  const [inlineQuote, setInlineQuote] = createSignal<string | null>(null);
  const [inlineStreamingId, setInlineStreamingId] = createSignal<string | null>(null);
  const [inlinePromptsOpen, setInlinePromptsOpen] = createSignal(false);
  const [inlineCopiedId, setInlineCopiedId] = createSignal<string | null>(null);
  const promptMemory = new Map<string, string>();
  const inlinePromptStore = createInlinePromptsStore({
    storage: {
      get: () => promptMemory.get("demo") ?? null,
      set: (value) => promptMemory.set("demo", value),
      remove: () => promptMemory.delete("demo"),
    },
    defaults: [
      { id: "hint", label: "思路提示", prompt: "给我一个不剧透的切入提示" },
      { id: "pitfall", label: "易错排查", prompt: "排查常见易错点" },
      { id: "variant", label: "同类变式", prompt: "给一道同类变式题" },
    ],
  });
  const demoAiStore = createAiServiceStore({
    byokStorageKey: "studia-playground:ai-byok:v1",
    serviceModeStorageKey: "studia-playground:ai-mode:v1",
  });
  const scroll = createChatStickToBottom();
  const inlineScroll = createChatStickToBottom();

  let streamTimer: ReturnType<typeof setInterval> | undefined;
  let inlineTimer: ReturnType<typeof setInterval> | undefined;
  let seq = 1;
  let inlineSeq = 0;

  function stopInlineStreaming() {
    if (inlineTimer !== undefined) {
      clearInterval(inlineTimer);
      inlineTimer = undefined;
    }
    const currentId = inlineStreamingId();
    if (currentId) {
      setInlineMessages((prev) =>
        prev.map((m) => (m.id === currentId ? { ...m, streaming: false } : m)),
      );
      setInlineStreamingId(null);
    }
  }

  function appendInlineMessage(text: string, reasoningHint?: string) {
    const clean = text.trim();
    const quote = inlineQuote();
    if (!clean && !quote) return;
    stopInlineStreaming();
    inlineSeq += 1;
    const uId = `iu-${inlineSeq}`;
    const aId = `ia-${inlineSeq}`;
    const fullReply = quote
      ? t(
          `Regarding "${quote}": expand sin(x) to x³ to keep the first non-zero term before dividing.`,
          `围绕引用「${quote}」：将 sin(x) 展开到 x³ 项再除以分母，即可保留首个非零主部 -1/6。`,
        )
      : t(
          `Inline hint for "${clean}": start from sin(x) = x - x³/6 + o(x³) and check the leading term after cancellation.`,
          `针对「${clean}」的题卡内追问提示：先写出 sin(x) = x - x³/6 + o(x³)，观察分子一阶相消后的首个非零项 -x³/6。`,
        );
    const reasoning =
      reasoningHint ??
      t(
        "Anchor response to the current question card without leaving the reading flow.",
        "基于当前题卡上下文生成简明提示，避免打断做题阅读流。",
      );

    setInlineMessages((prev) => [
      ...prev,
      {
        id: uId,
        role: "user",
        content: clean || t("Explain the quoted excerpt", "请解释这段引用内容"),
        quote: quote ?? undefined,
      },
      { id: aId, role: "assistant", content: "", reasoning, streaming: true },
    ]);
    setInlineDraft("");
    setInlineQuote(null);
    setInlineStreamingId(aId);
    inlineScroll.scrollToBottom("smooth");

    const chars = Array.from(fullReply);
    let cursor = 0;
    inlineTimer = setInterval(() => {
      cursor = Math.min(chars.length, cursor + 4);
      const nextText = chars.slice(0, cursor).join("");
      const done = cursor >= chars.length;
      setInlineMessages((prev) =>
        prev.map((m) => (m.id === aId ? { ...m, content: nextText, streaming: !done } : m)),
      );
      if (done) {
        if (inlineTimer !== undefined) {
          clearInterval(inlineTimer);
          inlineTimer = undefined;
        }
        setInlineStreamingId(null);
      }
    }, 30);
  }

  function handoffInlineToDock() {
    const existing = inlineMessages();
    if (existing.length > 0) {
      stopInlineStreaming();
      setMessages((prev) => [
        ...prev,
        ...existing.map((item) => ({
          ...item,
          id: `ho-${Date.now()}-${item.id}`,
          streaming: false,
        })),
      ]);
    }
    setDockOpen(true);
    scroll.scrollToBottom("smooth");
  }

  const inlinePresets = createMemo<ChatInlinePresetItem[]>(() =>
    inlinePromptStore.prompts.map((item) => ({
      id: item.id,
      label: item.label,
      onSelect: () => appendInlineMessage(item.prompt),
    })),
  );

  function stopStreaming() {
    if (streamTimer !== undefined) {
      clearInterval(streamTimer);
      streamTimer = undefined;
    }
    const currentId = streamingMsgId();
    if (currentId) {
      setMessages((prev) => prev.map((m) => (m.id === currentId ? { ...m, streaming: false } : m)));
      setStreamingMsgId(null);
    }
  }

  onCleanup(() => {
    stopStreaming();
    stopInlineStreaming();
  });

  function streamIntoAssistant(
    msgId: string,
    branchIdx: number,
    fullText: string,
    reasoning?: string,
  ) {
    stopStreaming();
    setStreamingMsgId(msgId);
    const chars = Array.from(fullText);
    let cursor = 0;

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId) return m;
        const branches = [...(m.branches ?? [])];
        branches[branchIdx] = {
          id: `${msgId}-b${branchIdx + 1}`,
          content: "",
          reasoning,
        };
        return { ...m, branches, activeBranch: branchIdx, streaming: true };
      }),
    );

    streamTimer = setInterval(() => {
      cursor = Math.min(chars.length, cursor + 3);
      const nextText = chars.slice(0, cursor).join("");
      const done = cursor >= chars.length;
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId) return m;
          const branches = [...(m.branches ?? [])];
          const existing = branches[branchIdx];
          if (existing) {
            branches[branchIdx] = { ...existing, content: nextText };
          }
          return { ...m, branches, streaming: !done };
        }),
      );
      if (done) {
        if (streamTimer !== undefined) {
          clearInterval(streamTimer);
          streamTimer = undefined;
        }
        setStreamingMsgId(null);
      }
    }, 35);
  }

  const sessionTitle = createMemo(
    () =>
      displaySessions().find((s) => s.id === activeSessionId())?.title ??
      t("Chat preview", "对话预览"),
  );

  const lastAssistantId = createMemo(() => {
    const list = messages();
    const last = list[list.length - 1];
    return last?.role === "assistant" ? last.id : null;
  });

  function appendUserMessage(text: string) {
    const clean = text.trim();
    const quote = pendingQuote();
    if (!clean && !quote) return;
    seq += 1;
    const userId = `u-${seq}`;
    const assistantId = `a-${seq}`;
    const replyText = quote
      ? t(
          `Based on "${quote}": retain up to the first non-zero term before taking the ratio.`,
          `围绕引用「${quote}」：可先保留到首个非零项再做比值化简。`,
        )
      : t(
          `Received "${clean}". This reply streams token by token locally inside Studia's domain-agnostic thread.`,
          `收到提问：「${clean}」。这是在 Studia 领域无关对话原语中本地模拟的流式回复。`,
        );
    const reasoningText = t(
      "Analyze prompt intent, preserve mathematical equivalence, and keep steps concise.",
      "解析提问意图，保留首个非零主部并精简推导步骤。",
    );

    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        role: "user",
        content: clean || t("Please explain the quoted excerpt.", "请详细解释我引用的片段"),
        quote: quote ?? undefined,
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        branches: [{ id: `${assistantId}-b1`, content: "", reasoning: reasoningText }],
        activeBranch: 0,
        streaming: true,
      },
    ]);
    setDraft("");
    setPendingQuote(null);
    scroll.scrollToBottom("smooth");
    streamIntoAssistant(assistantId, 0, replyText, reasoningText);
  }

  function regenerateBranch(msgId: string) {
    const target = messages().find((m) => m.id === msgId);
    if (!target || target.role !== "assistant") return;
    const nextIdx = target.branches?.length ?? 1;
    const alternateText = t(
      `Alternative draft #${nextIdx + 1}: verify sign and remainder o(x³) numerically near x = 0.1 to catch cancellation mistakes early.`,
      `替代草稿 #${nextIdx + 1}：可在 x = 0.1 附近代入检验符号与余项 o(x³)，快速排除一阶相消错误。`,
    );
    const reasoningText = t(
      `Generating alternative branch #${nextIdx + 1} with numerical verification.`,
      `正在生成第 ${nextIdx + 1} 个分支版本，并补充数值校验视角。`,
    );
    streamIntoAssistant(msgId, nextIdx, alternateText, reasoningText);
  }

  function selectBranch(msgId: string, nextIdx: number) {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, activeBranch: nextIdx } : m)));
  }

  const followUps = createMemo(() => [
    t("Expand to 5th order", "继续展开到五阶"),
    t("Show a counterexample", "给一个易错反例"),
  ]);

  return (
    <div class="flex flex-col gap-8">
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                stopStreaming();
                setMessages([]);
              }}
            >
              {t("Empty state", "查看空态")}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                stopStreaming();
                setMessages(createSampleMessages());
              }}
            >
              {t("Load sample thread", "载入示例会话")}
            </Button>
          </div>
          <Button size="sm" variant="primary" onClick={() => setDockOpen((v) => !v)}>
            {dockOpen()
              ? t("Close floating dock", "收起右下浮窗")
              : t("Open floating dock", "打开右下浮窗")}
          </Button>
        </div>

        <div class="st-chat-preview-card">
          <aside class="st-chat-preview-sidebar">
            <ChatSessionList
              sessions={displaySessions()}
              activeId={activeSessionId()}
              headerTitle=""
              newLabel={t("New conversation", "新对话")}
              searchPlaceholder={t("Search title or keyword…", "搜索标题或关键词…")}
              searchAriaLabel={t("Search conversations", "搜索对话历史")}
              clearSearchLabel={t("Clear search", "清空搜索")}
              emptyLabel={t("No conversations yet", "暂无历史对话")}
              noMatchLabel={t("No matching conversations", "暂无匹配的对话")}
              renameLabel={t("Rename", "重命名")}
              pinLabel={t("Pin", "置顶对话")}
              unpinLabel={t("Unpin", "取消置顶")}
              deleteLabel={t("Delete", "删除对话")}
              onSelect={(s) => setActiveSessionId(s.id)}
              onNew={() => {
                stopStreaming();
                setActiveSessionId(null);
                setMessages([]);
              }}
              onRename={(id, nextTitle) => {
                setSessions((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, titleKey: undefined, title: nextTitle } : item,
                  ),
                );
                return true;
              }}
              onTogglePin={(id) =>
                setSessions((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)),
                )
              }
              onDelete={(id) => setSessions((prev) => prev.filter((item) => item.id !== id))}
            />
          </aside>

          <div class="flex min-w-0 flex-col">
            <ChatPageLayout
              empty={messages().length === 0}
              activeClass="st-chat-preview-pane"
              emptyClass="st-chat-preview-pane--empty"
              headerTitle={sessionTitle()}
              newSessionLabel={
                <>
                  <PlusIcon variant="duotone" class="size-3.5 shrink-0" />
                  {t("New chat", "新对话")}
                </>
              }
              onNewSession={() => {
                stopStreaming();
                setMessages([]);
              }}
              heroTitle={t("Ask anything", "今天想探讨什么？")}
              heroSubtitle={t(
                "Composed from studia-ui/chat primitives with zero domain coupling.",
                "完全由 studia-ui/chat 领域无关原语组合。",
              )}
              starterGrid={
                <ChatStarterGrid
                  items={[
                    {
                      label: t("Break down key steps", "拆解切入思路"),
                      onSelect: () =>
                        appendUserMessage(
                          t("Give me a non-spoiler starting hint.", "给我一个不剧透的切入提示"),
                        ),
                    },
                    {
                      label: t("Check edge cases", "排查易错边界"),
                      onSelect: () =>
                        appendUserMessage(
                          t(
                            "Summarize conditions people easily miss.",
                            "总结这类题最容易忽略的条件",
                          ),
                        ),
                    },
                  ]}
                />
              }
              thread={
                <ChatThread
                  variant="page"
                  setViewportEl={scroll.setViewportEl}
                  showJumpToBottom={scroll.showJumpToBottom()}
                  hasUnseen={scroll.hasUnseen()}
                  jumpToBottomLabel={t("Jump to bottom", "回到底部")}
                  quoteSelectionLabel={t("Quote", "引用追问")}
                  quoteSelectionAriaLabel={t("Quote selected text", "引用消息")}
                  onJumpToBottom={() => scroll.scrollToBottom("smooth")}
                  quoteSelectionResetKey={activeSessionId() ?? ""}
                  onQuoteSelection={(excerpt) => setPendingQuote(excerpt)}
                >
                  <For each={messages()}>
                    {(msg) => (
                      <Show
                        when={msg.role === "assistant"}
                        fallback={
                          <ChatUserMessage
                            variant="page"
                            content={msg.content}
                            copyLabel={t("Copy prompt", "复制提问")}
                            copyIcon={(copied) => <CopyIcon active={copied} class="size-3.5" />}
                            editLabel={t("Edit & resend", "编辑并重发")}
                            editAriaLabel={t("Edit prompt text", "编辑提问内容")}
                            editPlaceholder={t("Update your prompt…", "修改提问内容…")}
                            editHint={t("Enter to send · Esc to cancel", "Enter 发送 · Esc 取消")}
                            cancelLabel={t("Cancel", "取消")}
                            saveAndResendLabel={t("Save & resend", "保存并重发")}
                            rollbackLabel={t("Rollback turn", "撤回此轮")}
                            quote={
                              <Show when={msg.quote}>
                                {(q) => (
                                  <div class="st-chat-quote-box mb-2 rounded-lg px-2.5 py-1 text-xs text-st-muted">
                                    {t("Quote: ", "引用：")}
                                    {q()}
                                  </div>
                                )}
                              </Show>
                            }
                            copied={copiedId() === msg.id}
                            onCopy={() => setCopiedId(msg.id)}
                            onEdit={(next) => {
                              setMessages((prev) =>
                                prev.map((item) =>
                                  item.id === msg.id ? { ...item, content: next } : item,
                                ),
                              );
                            }}
                            onRollback={() => {
                              stopStreaming();
                              setMessages((prev) => {
                                const idx = prev.findIndex((item) => item.id === msg.id);
                                return idx >= 0 ? prev.slice(0, idx) : prev;
                              });
                            }}
                          />
                        }
                      >
                        <ChatAssistantMessage
                          variant="page"
                          messageId={msg.id}
                          copyIcon={(copied) => <CopyIcon active={copied} class="size-3.5" />}
                          likeIcon={(liked) => <ThumbsUpIcon active={liked} class="size-3.5" />}
                          streaming={msg.streaming}
                          hasContent={activeBranchOf(msg).content.length > 0}
                          reasoning={activeBranchOf(msg).reasoning}
                          reasoningLabel={t("Reasoning", "思考过程")}
                          thinkingLabel={t("Thinking…", "深度思考中…")}
                          toolActions={[
                            {
                              label: t("Retrieve knowledge entries", "检索知识条目"),
                              detail: t("2 hits", "2 条"),
                              ok: true,
                            },
                          ]}
                          toolSuccessLabel={(n) => t(`Ran ${n} tool`, `已调用 ${n} 项工具`)}
                          copyLabel={t("Copy reply", "复制回复")}
                          likeLabel={t("Helpful reply", "赞同这条回复")}
                          likedLabel={t("Remove like", "取消赞同")}
                          retryLabel={t("Regenerate branch", "重新生成分支")}
                          copied={copiedId() === msg.id}
                          onCopy={() => setCopiedId(msg.id)}
                          liked={Boolean(msg.liked)}
                          onLikeChange={(liked) =>
                            setMessages((prev) =>
                              prev.map((item) => (item.id === msg.id ? { ...item, liked } : item)),
                            )
                          }
                          onRetry={() => regenerateBranch(msg.id)}
                          branchPicker={
                            <ChatBranchPicker
                              index={msg.activeBranch ?? 0}
                              count={msg.branches?.length ?? 1}
                              previousLabel={t("Previous branch", "上一版本")}
                              nextLabel={t("Next branch", "下一版本")}
                              ariaLabel={t("Response versions", "切换回复版本")}
                              onChange={(nextIdx) => selectBranch(msg.id, nextIdx)}
                            />
                          }
                          followUps={
                            <Show when={!msg.streaming && lastAssistantId() === msg.id}>
                              <ChatFollowUpSuggestions
                                label={t("Follow-up suggestions", "后续追问建议")}
                                items={followUps()}
                                onSelect={(prompt) => appendUserMessage(prompt)}
                              />
                            </Show>
                          }
                        >
                          <p class="whitespace-pre-wrap break-words">
                            {activeBranchOf(msg).content}
                          </p>
                        </ChatAssistantMessage>
                      </Show>
                    )}
                  </For>
                </ChatThread>
              }
              composer={
                <ChatComposer
                  variant="page"
                  isStreaming={Boolean(streamingMsgId())}
                  onStop={stopStreaming}
                  sendLabel={t("Send message", "发送消息")}
                  stopLabel={t("Stop generating", "停止生成")}
                  header={
                    <Show when={pendingQuote()}>
                      {(q) => (
                        <ChatQuotePreview
                          quote={q()}
                          label={t("Quote: ", "引用：")}
                          clearLabel={t("Remove quote", "移除引用")}
                          variant="page"
                          onClear={() => setPendingQuote(null)}
                        />
                      )}
                    </Show>
                  }
                  canSubmit={Boolean(draft().trim() || pendingQuote())}
                  onSend={() => appendUserMessage(draft())}
                >
                  <ChatTokenComposer
                    value={draft()}
                    onValueChange={setDraft}
                    onSubmit={(text) => appendUserMessage(text)}
                    triggers={slashTriggers()}
                    historyEntries={messages()
                      .filter((m) => m.role === "user")
                      .map((m) => m.content)}
                    variant="page"
                    ariaLabel={t("Message input", "输入消息")}
                    placeholder={t("Type / for commands...", "输入问题（/ 插入指令）…")}
                    allowEmptySubmit={Boolean(pendingQuote())}
                  />
                </ChatComposer>
              }
            />
          </div>
        </div>

        <ChatFloatingDock
          open={dockOpen()}
          onOpenChange={setDockOpen}
          title={t("Floating Chat Dock", "AI 助手浮窗")}
          closeLabel={t("Close dock", "关闭浮窗")}
          closeAriaLabel={t("Collapse chat dock", "收起对话浮窗")}
        >
          <ChatThread
            variant="dock"
            empty={messages().length === 0}
            quoteSelectionResetKey="dock-demo"
            onQuoteSelection={(excerpt) => setPendingQuote(excerpt)}
            emptyState={
              <ChatStarterGrid
                layout="stack"
                items={[
                  {
                    label: t("Quick summary", "快速总结要点"),
                    hint: t("Starter card stack", "浮窗快捷引导卡"),
                    onSelect: () =>
                      appendUserMessage(t("Summarize the key points quickly.", "帮我快速总结要点")),
                  },
                ]}
              />
            }
          >
            <For each={messages()}>
              {(msg) => (
                <Show
                  when={msg.role === "assistant"}
                  fallback={<ChatUserMessage variant="dock" content={msg.content} />}
                >
                  <ChatAssistantMessage
                    variant="dock"
                    messageId={`dock-${msg.id}`}
                    streaming={msg.streaming}
                    hasContent={activeBranchOf(msg).content.length > 0}
                  >
                    <p class="whitespace-pre-wrap break-words">{activeBranchOf(msg).content}</p>
                  </ChatAssistantMessage>
                </Show>
              )}
            </For>
          </ChatThread>
          <ChatComposer
            variant="dock"
            isStreaming={Boolean(streamingMsgId())}
            onStop={stopStreaming}
            canSubmit={Boolean(draft().trim())}
            onSend={() => appendUserMessage(draft())}
          >
            <ChatTokenComposer
              value={draft()}
              onValueChange={setDraft}
              onSubmit={(text) => appendUserMessage(text)}
              variant="dock"
              ariaLabel={t("Dock message input", "浮窗输入框")}
              placeholder={t("Ask in dock...", "在浮窗中提问…")}
            />
          </ChatComposer>
        </ChatFloatingDock>
      </div>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("Inline card AI panel", "题卡内嵌 AI 追问")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Embedded ChatInlinePanel inside a solid question card with preset pills, inline thread & quote preview, clear action, and handoff to the floating dock.",
              "嵌入实色题卡内的 ChatInlinePanel：包含快捷提示词胶囊、内嵌消息线程与引用追问、清空对话与转入浮窗继续。",
            )}
          </p>
        </div>

        <article class="st-surface flex flex-col gap-3 rounded-2xl p-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-medium text-st-subtle-foreground">
                {t("Sample question · Limits", "示例题卡 · 极限计算")}
              </div>
              <p class="mt-1 text-sm leading-relaxed text-st-foreground">
                {t(
                  "Evaluate lim (x → 0) (sin x − x) / x³ and identify why first-order equivalent substitution fails.",
                  "求极限 lim (x → 0) (sin x − x) / x³，并说明为什么不能在分子中直接用 sin x ~ x 替换。",
                )}
              </p>
            </div>
          </div>

          <ChatInlinePanel
            presets={inlinePresets()}
            presetsDisabled={Boolean(inlineStreamingId())}
            presetsTrailing={
              <Button
                variant="ghost"
                size="xs"
                iconOnly
                aria-label={t("Manage custom presets", "自定义快捷提示词")}
                onClick={() => setInlinePromptsOpen(true)}
                class="size-7 shrink-0 rounded-full text-st-subtle-foreground"
              >
                <PlusIcon class="size-3.5 shrink-0" />
              </Button>
            }
            clearLabel={t("Clear inline thread", "清空本题对话")}
            onClear={
              inlineMessages().length > 0 && !inlineStreamingId()
                ? () => {
                    stopInlineStreaming();
                    setInlineMessages([]);
                    setInlineQuote(null);
                  }
                : undefined
            }
            handoffLabel={t("Continue in floating dock", "在 AI 面板继续")}
            onHandoff={handoffInlineToDock}
            thread={
              <Show when={inlineMessages().length > 0}>
                <ChatThread
                  variant="inline"
                  setViewportEl={inlineScroll.setViewportEl}
                  quoteSelectionResetKey="inline-card-demo"
                  onQuoteSelection={(excerpt) => setInlineQuote(excerpt)}
                >
                  <For each={inlineMessages()}>
                    {(msg) => (
                      <Show
                        when={msg.role === "assistant"}
                        fallback={
                          <ChatUserMessage
                            variant="inline"
                            content={msg.content}
                            quote={
                              <Show when={msg.quote}>
                                {(q) => (
                                  <div class="st-chat-quote-box--inline mb-1.5 rounded-lg px-2 py-1 text-[11px] text-st-muted">
                                    {t("Quote: ", "引用：")}
                                    {q()}
                                  </div>
                                )}
                              </Show>
                            }
                          />
                        }
                      >
                        <ChatAssistantMessage
                          variant="inline"
                          messageId={`inline-${msg.id}`}
                          streaming={msg.streaming}
                          hasContent={msg.content.length > 0}
                          reasoning={msg.reasoning}
                          reasoningLabel={t("Reasoning", "思考过程")}
                          thinkingLabel={t("Thinking…", "思考中…")}
                          copied={inlineCopiedId() === msg.id}
                          onCopy={() => setInlineCopiedId(msg.id)}
                          copyLabel={t("Copy reply", "复制回复")}
                          onRetry={() =>
                            appendInlineMessage(t("Try another angle", "换个角度再讲解一次"))
                          }
                          retryLabel={t("Regenerate", "重新生成")}
                        >
                          <p class="whitespace-pre-wrap break-words">{msg.content}</p>
                        </ChatAssistantMessage>
                      </Show>
                    )}
                  </For>
                </ChatThread>
              </Show>
            }
            composer={
              <ChatComposer
                variant="inline"
                isStreaming={Boolean(inlineStreamingId())}
                onStop={stopInlineStreaming}
                canSubmit={Boolean(inlineDraft().trim() || inlineQuote())}
                onSend={() => appendInlineMessage(inlineDraft())}
                sendLabel={t("Send follow-up", "发送追问")}
                stopLabel={t("Stop generating", "停止生成")}
                aboveBox={
                  <Show when={inlineQuote()}>
                    {(q) => (
                      <ChatQuotePreview
                        variant="inline"
                        quote={q()}
                        label={t("Quote: ", "引用：")}
                        clearLabel={t("Remove quote", "移除引用")}
                        onClear={() => setInlineQuote(null)}
                        class="mb-2"
                      />
                    )}
                  </Show>
                }
              >
                <ChatTokenComposer
                  value={inlineDraft()}
                  onValueChange={setInlineDraft}
                  onSubmit={(text) => appendInlineMessage(text)}
                  triggers={slashTriggers()}
                  variant="inline"
                  ariaLabel={t("Inline follow-up input", "题卡追问输入框")}
                  placeholder={t(
                    "Follow up on this question… (/ commands)",
                    "继续追问这道题…（/ 插入指令）",
                  )}
                  allowEmptySubmit={Boolean(inlineQuote())}
                />
              </ChatComposer>
            }
          />
        </article>
      </section>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("Composer, attachments & context", "富输入、附件与上下文")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Token composer with @-mentions and / commands, staged attachments with progress & retry, quote preview, model picker, and token context meter.",
              "支持 @ 提及与 / 指令的富输入框、附件上传进度与重试、引用预览、模型选择与上下文用量指示器。",
            )}
          </p>
        </div>
        <ChatComposerExample />
      </section>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("Reasoning, tool calls & sources", "思考链、工具调用与引用来源")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Replayable agent plan, collapsible tool groups with expandable JSON args/output, reasoning trace, and sanitized citation cards/chips.",
              "可回放的执行计划、可折叠工具组与 JSON 参数/输出详情、深度思考过程以及安全引用来源卡片。",
            )}
          </p>
        </div>
        <ChatReasoningToolsExample />
      </section>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("Human-in-the-loop actions", "人机协作与动作确认")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Approval cards with severity tiers, single/multi-select option lists, and validated elicitation forms that collapse into receipts.",
              "带风险级别的审批卡片、单选/多选问题列表与支持提交校验的表单收集器，确认后自动收起为回执。",
            )}
          </p>
        </div>
        <ChatActionsExample />
      </section>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("Structured results & generative UI", "结构化结果与生成式 UI")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Sortable ChatDataTable that reflows in narrow containers, paired with dashboard metric/trend cards, sources, and follow-up chips.",
              "窄容器内自动折行的可排序数据表格，组合看板指标/趋势卡、引用来源与追问建议。",
            )}
          </p>
        </div>
        <ChatGenerativeUiExample />
      </section>

      <section class="flex flex-col gap-3 border-t border-st-separator pt-6">
        <div>
          <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground">
            {t("AI service & BYOK settings", "统一 AI 服务与 BYOK 配置")}
          </h2>
          <p class="mt-0.5 text-xs leading-relaxed text-st-subtle-foreground">
            {t(
              "Shared AiSettingsSection backed by createAiServiceStore with origin-bound credentials and official/BYOK mode switching.",
              "由 createAiServiceStore 驱动的通用 AiSettingsSection，支持官方服务/自带 API Key 切换、来源绑定与连接测试。",
            )}
          </p>
        </div>
        <AiSettingsSection store={demoAiStore} />
      </section>

      <ChatInlinePromptsDialog
        open={inlinePromptsOpen()}
        onOpenChange={setInlinePromptsOpen}
        items={inlinePromptStore.prompts}
        isDefault={inlinePromptStore.isDefault()}
        onAdd={inlinePromptStore.add}
        onUpdate={inlinePromptStore.update}
        onRemove={(id) => {
          inlinePromptStore.remove(id);
        }}
        onReset={inlinePromptStore.reset}
      />
    </div>
  );
}
