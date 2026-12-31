import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  ChatApprovalCard,
  ChatAssistantMessage,
  ChatAttachmentList,
  ChatBranchPicker,
  ChatContextMeter,
  ChatDataTable,
  ChatElicitationForm,
  ChatInlinePanel,
  ChatOptionList,
  ChatQuotePreview,
  ChatSessionList,
  ChatToolCall,
  ChatToolGroup,
  ChatUserMessage,
} from "../src/chat";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/chat (client)", () => {
  it("supports inline edit open, submit, and cancel in ChatUserMessage", () => {
    const onEdit = vi.fn();
    const onRollback = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatUserMessage content="Original prompt" onEdit={onEdit} onRollback={onRollback} />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const editBtn = host.querySelector<HTMLButtonElement>('button[aria-label="编辑并重发"]');
      expect(editBtn).not.toBeNull();
      editBtn?.click();
      flush();

      const textarea = host.querySelector<HTMLTextAreaElement>(
        'textarea[aria-label="编辑提问内容"]',
      );
      expect(textarea).not.toBeNull();
      expect(textarea?.value).toBe("Original prompt");

      const buttons = Array.from(host.querySelectorAll("button"));
      const cancelBtn = buttons.find((b) => b.textContent?.trim() === "取消");
      cancelBtn?.click();
      flush();
      expect(host.querySelector('textarea[aria-label="编辑提问内容"]')).toBeNull();

      host.querySelector<HTMLButtonElement>('button[aria-label="编辑并重发"]')?.click();
      flush();
      const ta2 = host.querySelector<HTMLTextAreaElement>('textarea[aria-label="编辑提问内容"]')!;
      ta2.value = "Updated prompt";
      ta2.dispatchEvent(new Event("input", { bubbles: true }));
      flush();

      const saveBtn = Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "保存并重发",
      );
      saveBtn?.click();
      flush();

      expect(onEdit).toHaveBeenCalledWith("Updated prompt");
      expect(onRollback).not.toHaveBeenCalled();

      host.querySelector<HTMLButtonElement>('button[aria-label="撤回此轮"]')?.click();
      expect(onRollback).toHaveBeenCalledTimes(1);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("filters ChatSessionList by title and searchText", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const onSelect = vi.fn();
    const [activeId, setActiveId] = createSignal<string | null>("s1");

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatSessionList
            sessions={[
              { id: "s1", title: "Calculus", updatedAt: 100, searchText: "taylor series" },
              { id: "s2", title: "Linear Algebra", updatedAt: 50, searchText: "eigenvalues" },
            ]}
            activeId={activeId()}
            onSelect={(s) => {
              setActiveId(s.id);
              onSelect(s.id);
            }}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const input = host.querySelector<HTMLInputElement>('input[aria-label="搜索对话历史"]');
      expect(input).not.toBeNull();
      input!.value = "eigen";
      input!.dispatchEvent(new Event("input", { bubbles: true }));
      flush();

      expect(host.textContent).toContain("Linear Algebra");
      expect(host.textContent).not.toContain("Calculus");

      const rowBtn = host.querySelector<HTMLButtonElement>(".st-chat-session-btn");
      rowBtn?.click();
      expect(onSelect).toHaveBeenCalledWith("s2");
    } finally {
      dispose();
      host.remove();
    }
  });

  it("updates ChatQuotePreview renderQuote reactively without STRICT_READ_UNTRACKED warnings", () => {
    for (const variant of ["dock", "mobile"] as const) {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const [quote, setQuote] = createSignal("First quote");
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      const dispose = render(
        () => (
          <StudiaProvider platform={variant === "mobile" ? "mobile" : "desktop"}>
            <ChatQuotePreview
              variant={variant}
              quote={quote()}
              onClear={() => {}}
              renderQuote={(text) => <span data-quote-body>{text}</span>}
            />
          </StudiaProvider>
        ),
        host,
      );
      flush();

      try {
        expect(host.querySelector("[data-quote-body]")?.textContent).toBe("First quote");

        setQuote("Updated quote");
        flush();
        expect(host.querySelector("[data-quote-body]")?.textContent).toBe("Updated quote");

        const strictWarnings = warnSpy.mock.calls
          .map((args) => args.map(String).join(" "))
          .filter((msg) => msg.includes("STRICT_READ_UNTRACKED"));
        expect(strictWarnings).toEqual([]);
      } finally {
        warnSpy.mockRestore();
        dispose();
        host.remove();
      }
    }
  });

  it("hides the clear button on ChatQuotePreview when onClear is omitted", () => {
    for (const variant of ["page", "inline", "mobile"] as const) {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const dispose = render(
        () => (
          <StudiaProvider platform={variant === "mobile" ? "mobile" : "desktop"}>
            <ChatQuotePreview variant={variant} quote="Read-only quote" />
          </StudiaProvider>
        ),
        host,
      );
      flush();

      try {
        expect(host.textContent).toContain("Read-only quote");
        expect(host.querySelectorAll('button[aria-label="移除引用"]').length).toBe(0);
      } finally {
        dispose();
        host.remove();
      }
    }
  });

  it("renders ChatAssistantMessage reasoning reactively with a single renderReasoning call", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const [reasoning, setReasoning] = createSignal("Step 1");
    const [streaming, setStreaming] = createSignal(true);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const renderReasoning = vi.fn((text: () => string, isStreaming: () => boolean) => (
      <span data-reasoning-text data-streaming={String(isStreaming())}>
        {text()}
      </span>
    ));

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatAssistantMessage
            messageId="m1"
            streaming={streaming()}
            hasContent={false}
            reasoning={reasoning()}
            renderReasoning={renderReasoning}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const nodeBefore = host.querySelector("[data-reasoning-text]");
      expect(nodeBefore?.textContent).toBe("Step 1");
      expect(nodeBefore?.getAttribute("data-streaming")).toBe("true");
      expect(renderReasoning).toHaveBeenCalledTimes(1);

      setReasoning("Step 1 -> Step 2");
      flush();

      const nodeAfter = host.querySelector("[data-reasoning-text]");
      expect(nodeAfter).toBe(nodeBefore);
      expect(nodeAfter?.textContent).toBe("Step 1 -> Step 2");
      expect(nodeAfter?.getAttribute("data-streaming")).toBe("true");
      expect(renderReasoning).toHaveBeenCalledTimes(1);

      setStreaming(false);
      flush();

      const trigger = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("思考过程"),
      );
      expect(trigger).toBeDefined();
      trigger?.click();
      flush();

      const nodeReopened = host.querySelector("[data-reasoning-text]");
      expect(nodeReopened?.textContent).toBe("Step 1 -> Step 2");
      expect(nodeReopened?.getAttribute("data-streaming")).toBe("false");

      const strictWarnings = warnSpy.mock.calls
        .map((args) => args.map(String).join(" "))
        .filter((msg) => msg.includes("STRICT_READ_UNTRACKED"));
      expect(strictWarnings).toEqual([]);
    } finally {
      warnSpy.mockRestore();
      dispose();
      host.remove();
    }
  });

  it("handles branch navigation, approval receipt, and option list single/multi/instant modes", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const [branch, setBranch] = createSignal(0);
    let lastBranch = 0;
    const onDecision = vi.fn();
    const onSingleSubmit = vi.fn();
    const onInstantSubmit = vi.fn();
    const onMultiSubmit = vi.fn();

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatBranchPicker
            index={branch()}
            count={2}
            onChange={(next) => {
              lastBranch = next;
              setBranch(next);
            }}
          />
          <ChatApprovalCard title="Deploy build" onDecision={onDecision} />
          <ChatOptionList
            title="Pick one"
            options={[
              { value: "a", label: "Alpha" },
              { value: "b", label: "Beta" },
            ]}
            onSubmit={onSingleSubmit}
          />
          <ChatOptionList
            title="Instant pick"
            instantSubmit
            options={[{ value: "fast", label: "Fast" }]}
            onSubmit={onInstantSubmit}
          />
          <ChatOptionList
            title="Pick many"
            multiple
            options={[
              { value: "x", label: "X-ray" },
              { value: "y", label: "Yankee" },
            ]}
            onSubmit={onMultiSubmit}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const nextBranchBtn = host.querySelector<HTMLButtonElement>('button[aria-label="下一版本"]');
      nextBranchBtn?.click();
      flush();
      expect(lastBranch).toBe(1);
      expect(host.textContent).toContain("2 / 2");

      const buttons = () => Array.from(host.querySelectorAll("button"));
      buttons()
        .find((b) => b.textContent?.trim() === "允许执行")
        ?.click();
      flush();
      expect(onDecision).toHaveBeenCalledWith("approved");
      expect(host.textContent).toContain("已允许");

      const radios = Array.from(host.querySelectorAll<HTMLElement>('[role="radio"]'));
      radios[1]?.click();
      flush();
      expect(onSingleSubmit).not.toHaveBeenCalled();
      buttons()
        .find((b) => b.textContent?.trim() === "确认选择")
        ?.click();
      flush();
      expect(onSingleSubmit).toHaveBeenCalledWith(["b"]);
      expect(host.textContent).toContain("Beta");

      buttons()
        .find((b) => b.textContent?.includes("Fast"))
        ?.click();
      flush();
      expect(onInstantSubmit).toHaveBeenCalledWith(["fast"]);

      const checkboxes = Array.from(host.querySelectorAll<HTMLElement>('[role="checkbox"]'));
      checkboxes[0]?.click();
      checkboxes[1]?.click();
      flush();
      buttons()
        .find((b) => b.textContent?.includes("确认选择 (2)"))
        ?.click();
      flush();
      expect(onMultiSubmit).toHaveBeenCalledWith(["x", "y"]);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("validates ChatElicitationForm only after submit and supports decline", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const onSubmit = vi.fn();
    const onDecline = vi.fn();

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatElicitationForm
            title="Report setup"
            fields={[
              { name: "title", label: "Title", type: "text", required: true },
              { name: "count", label: "Count", type: "number", defaultValue: 5 },
            ]}
            onSubmit={onSubmit}
            onDecline={onDecline}
          />
          <ChatElicitationForm
            title="Optional setup"
            fields={[{ name: "note", label: "Note", type: "text" }]}
            onDecline={onDecline}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      expect(host.textContent).not.toContain("请填写此项");
      const firstForm = host.querySelector("form")!;
      firstForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      flush();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(host.textContent).toContain("请填写此项");

      const titleInput = firstForm.querySelector<HTMLInputElement>('input[type="text"]')!;
      titleInput.value = "Midterm Review";
      titleInput.dispatchEvent(new Event("input", { bubbles: true }));
      flush();
      firstForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      flush();
      expect(onSubmit).toHaveBeenCalledWith({ title: "Midterm Review", count: 5 });
      expect(host.textContent).toContain("已提交");

      const skipBtn = Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "跳过",
      );
      skipBtn?.click();
      flush();
      expect(onDecline).toHaveBeenCalledTimes(1);
      expect(host.textContent).toContain("已跳过");
    } finally {
      dispose();
      host.remove();
    }
  });

  it("supports ChatToolGroup expand, ChatDataTable sorting, attachments retry/remove, and context popover", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const onRemove = vi.fn();
    const onRetry = vi.fn();

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatToolGroup
            tools={[
              {
                id: "t1",
                name: "lookup",
                title: "Lookup",
                status: "complete",
                args: { k: "v" },
                result: { ok: true },
              },
            ]}
          />
          <ChatToolCall tool={{ name: "fail_tool", status: "error", error: "Boom" }} />
          <ChatDataTable
            columns={[
              { key: "name", label: "Name", sortable: true },
              { key: "latency", label: "Latency", numeric: true, sortable: true },
            ]}
            rows={[
              { name: "Slow", latency: 900 },
              { name: "Fast", latency: 120 },
            ]}
          />
          <ChatAttachmentList
            items={[{ id: "a1", name: "err.png", status: "error", errorMessage: "Timeout" }]}
            onRemove={onRemove}
            onRetry={onRetry}
          />
          <ChatContextMeter
            usedTokens={64_000}
            maxTokens={128_000}
            breakdown={[{ label: "History", tokens: 64_000, tone: "accent" }]}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const groupBtn = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("已调用 1 项工具"),
      );
      groupBtn?.click();
      flush();
      expect(host.textContent).toContain("Lookup");
      expect(host.textContent).toContain("Boom");

      const latencySort = Array.from(host.querySelectorAll<HTMLButtonElement>("th button")).find(
        (b) => b.textContent?.includes("Latency"),
      )!;
      const th = latencySort.closest("th")!;
      expect(th.getAttribute("aria-sort")).toBe("none");
      latencySort.click();
      flush();
      expect(th.getAttribute("aria-sort")).toBe("ascending");
      expect(host.querySelector("tbody tr td")?.textContent).toBe("Fast");
      latencySort.click();
      flush();
      expect(th.getAttribute("aria-sort")).toBe("descending");
      expect(host.querySelector("tbody tr td")?.textContent).toBe("Slow");

      host.querySelector<HTMLButtonElement>('button[aria-label="重试上传 err.png"]')?.click();
      host.querySelector<HTMLButtonElement>('button[aria-label="移除附件 err.png"]')?.click();
      expect(onRetry).toHaveBeenCalledWith("a1");
      expect(onRemove).toHaveBeenCalledWith("a1");

      const meterBtn = host.querySelector<HTMLButtonElement>(".st-chat-context-trigger")!;
      expect(meterBtn.textContent).toContain("50%");
    } finally {
      dispose();
      host.remove();
    }
  });

  it("invokes preset, clear, and handoff callbacks in ChatInlinePanel", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const onPreset = vi.fn();
    const onClear = vi.fn();
    const onHandoff = vi.fn();

    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatInlinePanel
            presets={[{ id: "hint", label: "思路提示", onSelect: onPreset }]}
            onClear={onClear}
            onHandoff={onHandoff}
            composer={<div>Composer</div>}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const presetBtn = Array.from(host.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("思路提示"),
      );
      presetBtn?.click();
      host.querySelector<HTMLButtonElement>('button[aria-label="清空对话"]')?.click();
      host.querySelector<HTMLButtonElement>('button[aria-label="在 AI 面板继续"]')?.click();

      expect(onPreset).toHaveBeenCalledTimes(1);
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(onHandoff).toHaveBeenCalledTimes(1);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("awaits async approval decisions and blocks duplicate or opposite clicks while pending", async () => {
    const first = Promise.withResolvers<void>();
    const second = Promise.withResolvers<void>();
    const calls: string[] = [];
    const onDecision = vi.fn((decision: "approved" | "denied") => {
      calls.push(decision);
      return calls.length === 1 ? first.promise : second.promise;
    });

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatApprovalCard title="Deploy" onDecision={onDecision} />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    try {
      const card = host.querySelector<HTMLElement>("section.st-chat-action-card")!;
      const findBtn = (label: string) =>
        Array.from(host.querySelectorAll("button")).find((b) => b.textContent?.trim() === label)!;

      findBtn("允许执行").click();
      flush();
      expect(card.getAttribute("data-state")).toBe("pending");
      expect(card.getAttribute("aria-busy")).toBe("true");
      expect(findBtn("允许执行").disabled).toBe(true);
      expect(findBtn("拒绝").disabled).toBe(true);

      findBtn("拒绝").click();
      expect(calls).toEqual(["approved"]);

      first.reject(new Error("boom"));
      await Promise.resolve();
      await Promise.resolve();
      flush();
      expect(card.getAttribute("data-state")).toBe("pending");
      expect(card.getAttribute("aria-busy")).toBeNull();
      expect(findBtn("允许执行").disabled).toBe(false);
      expect(findBtn("拒绝").disabled).toBe(false);

      findBtn("允许执行").click();
      flush();
      second.resolve();
      await Promise.resolve();
      await Promise.resolve();
      flush();
      expect(card.getAttribute("data-state")).toBe("approved");
    } finally {
      dispose();
      host.remove();
    }

    const controlled = Promise.withResolvers<void>();
    const controlledCalls: string[] = [];
    const host2 = document.createElement("div");
    document.body.appendChild(host2);
    const dispose2 = render(
      () => (
        <StudiaProvider platform="desktop">
          <ChatApprovalCard
            title="Controlled"
            state="pending"
            onDecision={(d) => {
              controlledCalls.push(d);
              return controlled.promise;
            }}
          />
        </StudiaProvider>
      ),
      host2,
    );
    flush();

    try {
      const findBtn = (label: string) =>
        Array.from(host2.querySelectorAll("button")).find((b) => b.textContent?.trim() === label)!;
      findBtn("允许执行").click();
      flush();
      expect(findBtn("拒绝").disabled).toBe(true);
      findBtn("拒绝").click();
      expect(controlledCalls).toEqual(["approved"]);
      controlled.resolve();
      await Promise.resolve();
      await Promise.resolve();
      flush();
      expect(findBtn("拒绝").disabled).toBe(false);
    } finally {
      dispose2();
      host2.remove();
    }
  });
});
