import { renderToString } from "@solidjs/web";
import { createRoot } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  CHAT_COMPOSER_SURFACE_CLASSES,
  ChatAgentPlan,
  ChatApprovalCard,
  ChatAssistantMessage,
  ChatAttachmentList,
  ChatBranchPicker,
  ChatComposer,
  ChatContextMeter,
  ChatDataTable,
  ChatElicitationForm,
  ChatFloatingDock,
  ChatFollowUpSuggestions,
  ChatInlinePanel,
  ChatOptionList,
  ChatPageLayout,
  ChatQuotePreview,
  ChatSessionList,
  ChatSources,
  ChatStarterGrid,
  ChatThread,
  ChatTokenComposer,
  ChatToolCall,
  ChatToolGroup,
  ChatUserMessage,
  createChatStickToBottom,
  isSafeChatHref,
} from "../src/chat";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/chat", () => {
  it("renders ChatPageLayout empty and active states with starters, thread, and composer", () => {
    const emptyHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ChatPageLayout
          empty
          heroTitle="Ask anything"
          heroSubtitle="Start a focused session"
          composer={<div>Composer slot</div>}
          starterGrid={
            <ChatStarterGrid
              items={[
                {
                  label: "Explain step by step",
                  hint: "Structured derivation",
                  onSelect: () => {},
                },
              ]}
            />
          }
          thread={<div>Thread slot</div>}
        />
      </StudiaProvider>
    ));
    expect(emptyHtml).toContain("Ask anything");
    expect(emptyHtml).toContain("Start a focused session");
    expect(emptyHtml).toContain("Explain step by step");
    expect(emptyHtml).toContain("Composer slot");

    const activeHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ChatPageLayout
          empty={false}
          headerTitle="Limits session"
          onNewSession={() => {}}
          composer={<div>Active composer</div>}
          thread={
            <ChatThread
              variant="page"
              showJumpToBottom
              hasUnseen
              onJumpToBottom={() => {}}
              onQuoteSelection={() => {}}
            >
              <ChatUserMessage
                variant="page"
                content="Solve sin(x)/x"
                contextLabel="Topic: Limits"
                onCopy={() => {}}
                onEdit={() => {}}
                onRollback={() => {}}
              />
              <ChatAssistantMessage
                variant="page"
                messageId="m-1"
                hasContent
                reasoning="Apply Taylor expansion"
                toolActions={[{ label: "Search formulas", detail: "2 hits", ok: true }]}
                onCopy={() => {}}
                onLikeChange={() => {}}
                onRetry={() => {}}
              >
                <p>The limit is 1.</p>
              </ChatAssistantMessage>
            </ChatThread>
          }
        />
      </StudiaProvider>
    ));
    expect(activeHtml).toContain("Limits session");
    expect(activeHtml).toContain("Solve sin(x)/x");
    expect(activeHtml).toContain("The limit is 1.");
    expect(activeHtml).toContain('data-st-chat-select="m-1"');
    expect(activeHtml).toContain("st-chat-msg-actions");
    expect(activeHtml).toContain('aria-label="回到底部"');
    expect(CHAT_COMPOSER_SURFACE_CLASSES.page).toContain("st-chat-surface--page");
  });

  it("renders ChatSessionList, ChatQuotePreview, ChatComposer, ChatTokenComposer, and ChatFloatingDock", () => {
    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ChatSessionList
          sessions={[
            { id: "s1", title: "Older chat", updatedAt: 10, searchText: "taylor" },
            { id: "s2", title: "Pinned chat", pinned: true, updatedAt: 5 },
          ]}
          activeId="s2"
          onSelect={() => {}}
          onNew={() => {}}
          onRename={() => true}
          onTogglePin={() => {}}
          onDelete={() => {}}
        />
        <ChatQuotePreview quote="x -> 0" variant="dock" onClear={() => {}} />
        <ChatQuotePreview quote="mobile quote" variant="mobile" onClear={() => {}} />
        <ChatComposer variant="dock" canSubmit onSend={() => {}} onStop={() => {}}>
          <ChatTokenComposer
            value="hello"
            onValueChange={() => {}}
            onSubmit={() => {}}
            placeholder="Type..."
            triggers={[{ char: "/", boundary: "word", items: [{ value: "hint", label: "/hint" }] }]}
          />
        </ChatComposer>
        <ChatFloatingDock open onOpenChange={() => {}} title="Assistant Dock">
          <div>Dock body</div>
        </ChatFloatingDock>
      </StudiaProvider>
    ));

    expect(html.indexOf("Pinned chat")).toBeLessThan(html.indexOf("Older chat"));
    expect(html).toContain("st-chat-search");
    expect(html).toContain("st-chat-token-editor");
    expect(html).toContain("mobile quote");
    expect(html).toContain("st-chat-dock-panel");
    expect(html).toContain("Assistant Dock");
  });

  it("exposes createChatStickToBottom initial state safely in SSR/root", () => {
    createRoot((disposeRoot) => {
      const scroll = createChatStickToBottom({ threshold: 40 });
      expect(scroll.showJumpToBottom()).toBe(false);
      expect(scroll.hasUnseen()).toBe(false);
      disposeRoot();
    });
  });

  it("renders expanded assistant-ui inspired chat primitives and sanitizes unsafe source hrefs", () => {
    expect(isSafeChatHref("https://example.com")).toBe(true);
    expect(isSafeChatHref("http://example.com/a")).toBe(true);
    expect(isSafeChatHref("mailto:test@example.com")).toBe(true);
    expect(isSafeChatHref("/docs/guide")).toBe(true);
    expect(isSafeChatHref("/")).toBe(true);
    expect(isSafeChatHref("#section")).toBe(true);
    expect(isSafeChatHref("//evil.com/path")).toBe(false);
    expect(isSafeChatHref("///evil.com")).toBe(false);
    expect(isSafeChatHref("/\\evil.com")).toBe(false);
    expect(isSafeChatHref("javascript:alert(1)")).toBe(false);
    expect(isSafeChatHref("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeChatHref("vbscript:msgbox(1)")).toBe(false);

    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <ChatBranchPicker index={0} count={3} onChange={() => {}} />
        <ChatFollowUpSuggestions
          items={["Explain further", { label: "Compare", prompt: "Compare A and B" }]}
          onSelect={() => {}}
        />
        <ChatSources
          defaultOpen
          sources={[
            { title: "Safe Doc", url: "https://docs.solidjs.com", snippet: "Official docs" },
            { title: "Unsafe Link", url: "javascript:alert(1)", snippet: "Should not link" },
          ]}
        />
        <ChatAttachmentList
          items={[
            { id: "1", name: "notes.pdf", status: "ready", sizeLabel: "1.2 MB" },
            { id: "2", name: "draft.ts", kind: "code", status: "uploading", progress: 45 },
            { id: "3", name: "shot.png", kind: "image", status: "error", errorMessage: "Timeout" },
          ]}
          onRemove={() => {}}
          onRetry={() => {}}
        />
        <ChatContextMeter
          usedTokens={42_000}
          maxTokens={128_000}
          breakdown={[{ label: "Prompt", tokens: 42_000, tone: "accent" }]}
        />
        <ChatAgentPlan
          title="Verification plan"
          steps={[
            { id: "s1", title: "Search docs", status: "completed" },
            { id: "s2", title: "Run checks", status: "in_progress" },
          ]}
        />
        <ChatToolGroup
          defaultOpen
          tools={[
            {
              id: "t1",
              name: "search",
              title: "Search index",
              status: "complete",
              durationMs: 140,
              args: { q: "taylor" },
              result: { count: 2 },
            },
          ]}
        />
        <ChatToolCall tool={{ name: "verify", status: "error", error: "Failed check" }} />
        <ChatApprovalCard
          title="Remove stale files"
          command="rm -rf tmp/*"
          severity="destructive"
          details={[{ label: "Target", value: "tmp/*", mono: true }]}
          onDecision={() => {}}
        />
        <ChatOptionList
          title="Choose format"
          options={[
            { value: "md", label: "Markdown" },
            { value: "pdf", label: "PDF" },
          ]}
          onSubmit={() => {}}
        />
        <ChatElicitationForm
          title="Export parameters"
          fields={[
            { name: "name", label: "Name", type: "text", required: true },
            { name: "limit", label: "Limit", type: "number", defaultValue: 10 },
            {
              name: "mode",
              label: "Mode",
              type: "select",
              defaultValue: "a",
              options: [{ value: "a", label: "Alpha" }],
            },
            { name: "notes", label: "Include notes", type: "boolean", defaultValue: true },
          ]}
          onSubmit={() => {}}
          onDecline={() => {}}
        />
        <ChatDataTable
          caption="Eval summary"
          columns={[
            { key: "model", label: "Model", sortable: true },
            { key: "score", label: "Score", numeric: true, sortable: true },
          ]}
          rows={[
            { model: "Pro", score: 94 },
            { model: "Fast", score: 88 },
          ]}
        />
        <ChatInlinePanel
          presets={[{ id: "hint", label: "思路提示", onSelect: () => {} }]}
          onClear={() => {}}
          onHandoff={() => {}}
          thread={
            <ChatThread variant="inline">
              <ChatUserMessage variant="inline" content="Inline question" />
            </ChatThread>
          }
          composer={
            <ChatComposer variant="inline" canSubmit onSend={() => {}}>
              <div>Inline input</div>
            </ChatComposer>
          }
        />
      </StudiaProvider>
    ));

    expect(html).toContain("1 / 3");
    expect(html).toContain("Explain further");
    expect(html).toContain('href="https://docs.solidjs.com"');
    expect(html).not.toContain("javascript:alert(1)");
    expect(html).toContain("notes.pdf");
    expect(html).toContain("45%");
    expect(html).toContain("Timeout");
    expect(html).toContain("33%");
    expect(html).toContain("Verification plan");
    expect(html).toContain("Search index");
    expect(html).toContain("140 ms");
    expect(html).toContain("Failed check");
    expect(html).toContain("Remove stale files");
    expect(html).toContain("Choose format");
    expect(html).toContain("Export parameters");
    expect(html).toContain("Eval summary");
    expect(html).toContain("data-inline-ai-panel");
    expect(html).toContain("st-chat-inline-thread");
    expect(html).toContain("思路提示");
    expect(html).toContain('aria-label="清空对话"');
    expect(html).toContain('aria-label="在 AI 面板继续"');
  });
});
