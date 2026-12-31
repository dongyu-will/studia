import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialogHost } from "../src/components/Dialog/ConfirmDialogHost";
import { createConfirmController, createDismissGuard } from "../src/components/Dialog/confirmState";
import { StudiaProvider } from "../src/provider";

describe("studia-ui/dialog/confirm", () => {
  it("queues destructive confirms when a host is registered and resolves entries in order", async () => {
    const ctrl = createConfirmController({ confirmLabel: "确认", cancelLabel: "取消" });
    const release = ctrl.registerHost();

    const first = ctrl.confirm({ title: "删除 A", destructive: true });
    const second = ctrl.confirm({ title: "删除 B", confirmPhrase: "删除" });
    flush();

    expect(ctrl.active()?.options.title).toBe("删除 A");
    ctrl.resolve(ctrl.active()!, true);
    flush();
    expect(await first).toBe(true);

    expect(ctrl.active()?.options.title).toBe("删除 B");
    ctrl.resolve(ctrl.active()!, false);
    flush();
    expect(await second).toBe(false);
    expect(ctrl.active()).toBeNull();

    release();
  });

  it("resolves pending entries to false when the last host unmounts", async () => {
    const ctrl = createConfirmController();
    const release = ctrl.registerHost();
    const pending = ctrl.confirm({ title: "注销", confirmPhrase: "确认注销" });
    flush();
    expect(ctrl.active()).not.toBeNull();

    release();
    flush();
    expect(ctrl.active()).toBeNull();
    expect(await pending).toBe(false);
  });

  it("routes ordinary confirms through the registered host queue when mounted", async () => {
    const ctrl = createConfirmController({ confirmLabel: "确认", cancelLabel: "取消" });
    const release = ctrl.registerHost();

    const pending = ctrl.confirm({ title: "放弃修改？" });
    flush();

    expect(ctrl.active()?.options.title).toBe("放弃修改？");
    ctrl.resolve(ctrl.active()!, true);
    flush();
    expect(await pending).toBe(true);

    release();
  });

  it("fails closed and returns false for phrase confirms when no host is mounted", async () => {
    const ctrl = createConfirmController();
    expect(await ctrl.confirm({ title: "注销", confirmPhrase: "确认注销" })).toBe(false);
    expect(ctrl.active()).toBeNull();
  });

  it("mounts ConfirmDialogHost cleanly when idle and shows destructive dialog when queued", async () => {
    const ctrl = createConfirmController({ confirmLabel: "确认", cancelLabel: "取消" });
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ConfirmDialogHost controller={ctrl} />
        </StudiaProvider>
      ),
      host,
    );
    try {
      flush();
      expect(document.querySelector('[data-slot="alert-dialog-content"]')).toBeNull();
      const pending = ctrl.confirm({ title: "永久删除？", destructive: true });
      flush();
      const content = document.querySelector('[data-slot="alert-dialog-content"]');
      expect(content?.textContent).toContain("永久删除？");
      ctrl.resolve(ctrl.active()!, false);
      flush();
      expect(await pending).toBe(false);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("lets ConfirmDialogHost defaultConfirmLabel and defaultCancelLabel take effect", async () => {
    const ctrl = createConfirmController();
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ConfirmDialogHost
            controller={ctrl}
            defaultConfirmLabel="确定删除"
            defaultCancelLabel="暂不"
          />
        </StudiaProvider>
      ),
      host,
    );
    try {
      flush();
      const pending = ctrl.confirm({ title: "确认操作？" });
      flush();
      const content = document.querySelector('[data-slot="alert-dialog-content"]');
      expect(content?.textContent).toContain("确定删除");
      expect(content?.textContent).toContain("暂不");
      expect(content?.textContent).not.toContain("Confirm");
      expect(content?.textContent).not.toContain("Cancel");
      ctrl.resolve(ctrl.active()!, true);
      flush();
      expect(await pending).toBe(true);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("preserves data-agent-confirm using effective confirm labels for phrase-protected actions", async () => {
    const check = async (defaultConfirmLabel: string | undefined, expected: string) => {
      const ctrl = createConfirmController();
      const host = document.createElement("div");
      document.body.appendChild(host);
      const dispose = render(
        () => (
          <StudiaProvider platform="desktop">
            <ConfirmDialogHost controller={ctrl} defaultConfirmLabel={defaultConfirmLabel} />
          </StudiaProvider>
        ),
        host,
      );
      try {
        flush();
        const pending = ctrl.confirm({ title: "清空数据？", confirmPhrase: "DELETE" });
        flush();
        const btn = document.querySelector("[data-agent-confirm]");
        expect(btn?.getAttribute("data-agent-confirm")).toBe(expected);
        expect(btn?.textContent?.trim()).toBe(expected);
        ctrl.resolve(ctrl.active()!, false);
        flush();
        expect(await pending).toBe(false);
      } finally {
        dispose();
        host.remove();
      }
    };

    await check("确定删除", "确定删除");
    await check(undefined, "Confirm");
  });

  it("re-registers cleanly when the controller prop switches", async () => {
    const firstCtrl = createConfirmController();
    const secondCtrl = createConfirmController();
    const [activeCtrl, setActiveCtrl] = createSignal(firstCtrl);
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <ConfirmDialogHost controller={activeCtrl()} />
        </StudiaProvider>
      ),
      host,
    );
    try {
      flush();
      const p1 = firstCtrl.confirm({ title: "旧队列", destructive: true });
      flush();
      expect(document.querySelector('[data-slot="alert-dialog-content"]')?.textContent).toContain(
        "旧队列",
      );

      setActiveCtrl(secondCtrl);
      flush();
      expect(await p1).toBe(false);

      const p2 = secondCtrl.confirm({ title: "新队列", destructive: true });
      flush();
      expect(document.querySelector('[data-slot="alert-dialog-content"]')?.textContent).toContain(
        "新队列",
      );
      secondCtrl.resolve(secondCtrl.active()!, true);
      flush();
      expect(await p2).toBe(true);
    } finally {
      dispose();
      host.remove();
    }
  });

  it("guards dirty dismissals and prevents duplicate concurrent confirmations", async () => {
    let dirty = false;
    const onDismiss = vi.fn();
    let resolveConfirm!: (ok: boolean) => void;
    const confirmFn = vi.fn(
      () =>
        new Promise<boolean>((r) => {
          resolveConfirm = r;
        }),
    );

    const guard = createDismissGuard({
      isDirty: () => dirty,
      onDismiss,
      getConfirmOptions: () => ({ title: "放弃修改？" }),
      confirmFn,
    });

    // Clean close happens synchronously without calling confirmFn
    const cancelClean = vi.fn();
    guard.handleOpenChange(false, { cancel: cancelClean });
    expect(cancelClean).not.toHaveBeenCalled();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(confirmFn).not.toHaveBeenCalled();

    // Dirty close cancels immediate close and deduplicates concurrent triggers
    dirty = true;
    const cancelDirty = vi.fn();
    guard.handleOpenChange(false, { cancel: cancelDirty });
    guard.handleOpenChange(false, { cancel: cancelDirty });
    expect(cancelDirty).toHaveBeenCalledTimes(2);
    expect(confirmFn).toHaveBeenCalledTimes(1);

    resolveConfirm(false);
    await Promise.resolve();
    expect(onDismiss).toHaveBeenCalledTimes(1);

    guard.handleOpenChange(false, { cancel: cancelDirty });
    resolveConfirm(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });
});
