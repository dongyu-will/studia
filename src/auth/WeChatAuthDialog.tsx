import "../styles/auth.css";
import type { JSX } from "@solidjs/web";
import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/solid/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@ui-sdk/solid/otp-input";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Match,
  onCleanup,
  Show,
  Switch,
} from "solid-js";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/Dialog/Dialog";
import { DialogActionButton, DialogCloseButton } from "../components/Dialog/DialogParts";
import { ArrowLeftIcon, RefreshIcon, WarningCircleIcon } from "../icons";
import { MobileSheet } from "../mobile/MobileSheet";
import { useOptionalStudia } from "../provider";
import { AuthSampleQr } from "./AuthSampleQr";
import {
  buildWeChatOAuthStartUrl,
  isLocalDevHostname,
  isWeChatBrowser,
  type WeChatAuthDialogAdapter,
  type WeChatQrSessionData,
} from "./core";

export interface WeChatAuthPanelProps {
  active?: boolean;
  mobile?: boolean;
  brandMark: JSX.Element;
  qrBadge?: JSX.Element;
  brandName: string;
  tagline: string;
  illustration?: JSX.Element;
  title?: string;
  srTitlePrefix?: string;
  description?: string;
  officialAccountName?: string;
  oauthPrompt?: string;
  slowSyncHint?: string;
  slowScanSyncHint?: string;
  codeLength?: number;
  devMode?: boolean;
  inWeChatBrowser?: boolean;
  adapter: WeChatAuthDialogAdapter;
}

export interface WeChatAuthDialogProps extends Omit<WeChatAuthPanelProps, "active"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ariaLabel?: string;
  showCloseButton?: boolean;
  dialogClass?: string;
  sheetClass?: string;
}

function CodeLoginForm(props: {
  mobile: boolean;
  adapter: WeChatAuthDialogAdapter;
  codeLength: number;
  officialAccountName: string;
  slowSyncHint: string;
}) {
  const slots = createMemo(() => Array.from({ length: props.codeLength }, (_, i) => i));
  const [code, setCode] = createSignal("");
  const [error, setError] = createSignal("");
  const [submitting, setSubmitting] = createSignal(false);
  const [slowSubmit, setSlowSubmit] = createSignal(false);
  const controller = new AbortController();
  onCleanup(() => controller.abort());

  createEffect(
    () => submitting(),
    (active) => {
      if (!active) {
        setSlowSubmit(false);
        return;
      }
      const timer = globalThis.setTimeout(() => setSlowSubmit(true), 1200);
      return () => globalThis.clearTimeout(timer);
    },
  );

  async function submitCode(raw: string) {
    if (submitting()) return;
    const trimmed = raw.trim();
    if (trimmed.length < props.codeLength) {
      setError(`请输入完整的 ${props.codeLength} 位登录码`);
      return;
    }
    setError("");
    setSubmitting(true);
    const result = await props.adapter.verifyLoginCode(trimmed, { signal: controller.signal });
    if (controller.signal.aborted) return;
    setSubmitting(false);
    if (!result.ok && result.code !== "ABORTED") {
      if (result.code === "SUSPENDED") setCode("");
      setError(result.error);
    }
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    void submitCode(code());
  }

  return (
    <form novalidate onSubmit={submit} class="flex flex-col gap-5">
      <Field invalid={Boolean(error())} class="flex flex-col gap-2">
        <FieldLabel class="text-sm font-medium text-st-foreground">一次性登录码</FieldLabel>
        <OTPInput
          name="code"
          maxLength={props.codeLength}
          pattern="alphanumeric"
          inputMode="text"
          textAlign="center"
          autoComplete="one-time-code"
          value={code()}
          onValueChange={(value) => {
            setCode(value.toUpperCase());
            setError("");
          }}
          onValueCommit={(value) => {
            const upper = value.toUpperCase();
            setCode(upper);
            void submitCode(upper);
          }}
          required
          disabled={submitting()}
        >
          <OTPInputGroup class="gap-1.5">
            <For each={slots()}>
              {(index) => (
                <OTPInputSlot
                  index={index}
                  class="h-11 w-10 rounded-xl text-base font-medium uppercase tabular-nums sm:w-11"
                />
              )}
            </For>
          </OTPInputGroup>
        </OTPInput>
        <div class="min-h-[2lh] text-xs leading-relaxed">
          <Show
            when={error()}
            fallback={
              <FieldDescription class="text-st-muted">
                在微信公众号「{props.officialAccountName}」发送「登录」获取，5 分钟内有效。
              </FieldDescription>
            }
          >
            <FieldError match role="alert" class="text-st-destructive">
              {error()}
            </FieldError>
          </Show>
        </div>
      </Field>
      <DialogActionButton
        mobile={props.mobile}
        type="submit"
        variant="primary"
        size="md"
        disabled={submitting() || code().trim().length < props.codeLength}
        class="min-h-11 w-full justify-center"
      >
        {submitting() ? "正在验证…" : "验证并登录"}
      </DialogActionButton>
      <Show when={slowSubmit()}>
        <p role="status" class="m-0 text-center text-xs text-st-muted">
          {props.slowSyncHint}
        </p>
      </Show>
    </form>
  );
}

type QrPanelState =
  | { status: "loading" }
  | { status: "ready"; url: string; onError: () => void }
  | { status: "error"; message: string }
  | { status: "local"; login: () => void }
  | { status: "signing-in" };

function QrLoginPanel(props: {
  active: boolean;
  mobile: boolean;
  adapter: WeChatAuthDialogAdapter;
  qrBadge: JSX.Element;
  devMode: boolean;
  slowScanSyncHint: string;
  onUseCode: () => void;
}) {
  const [state, setState] = createSignal<QrPanelState>({ status: "loading" });
  const [remaining, setRemaining] = createSignal(0);
  const [slowPoll, setSlowPoll] = createSignal(false);
  const [request, setRequest] = createSignal({ nonce: 0, forceRefresh: false });
  const retry = () => setRequest((r) => ({ nonce: r.nonce + 1, forceRefresh: true }));

  let localAttemptSeq = 0;
  const beginAttempt = () => props.adapter.beginAttempt?.() ?? ++localAttemptSeq;
  const isCurrentAttempt = (seq: number) =>
    props.adapter.isCurrentAttempt ? props.adapter.isCurrentAttempt(seq) : seq === localAttemptSeq;

  createEffect(
    () => ({
      active: props.active,
      nonce: request().nonce,
      forceRefresh: request().forceRefresh,
    }),
    (req) => {
      if (!req.active) return;

      const attemptSeq = beginAttempt();
      const controller = new AbortController();
      const signal = controller.signal;
      const active = () => !signal.aborted && isCurrentAttempt(attemptSeq);
      let pollTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
      let slowPollTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
      let countdown: ReturnType<typeof globalThis.setInterval> | undefined;
      let pollInFlight = false;

      function stop() {
        controller.abort();
        globalThis.clearTimeout(pollTimer);
        globalThis.clearTimeout(slowPollTimer);
        globalThis.clearInterval(countdown);
      }

      function fail(message: string) {
        if (!active()) return;
        stop();
        setSlowPoll(false);
        setState({ status: "error", message });
      }

      function activateQr(
        initialQr: WeChatQrSessionData,
        initialExpiresAt: number,
        reused: boolean,
      ) {
        let qr = initialQr;
        let expiresAt = initialExpiresAt;
        let recoverStaleReuse = reused;
        const pollInterval = Math.max(1000, qr.pollIntervalMs);
        const expired = () => {
          props.adapter.clearCachedQrSession?.(qr.sessionId);
          fail("登录已超时，请刷新后重试");
        };

        async function poll() {
          if (!active()) return;
          pollInFlight = true;
          globalThis.clearTimeout(slowPollTimer);
          slowPollTimer = globalThis.setTimeout(() => {
            if (active() && pollInFlight) setSlowPoll(true);
          }, 1200);
          const res = await props.adapter.pollQrLogin(qr.sessionId, qr.pollToken, {
            signal,
            attemptSeq,
          });
          pollInFlight = false;
          globalThis.clearTimeout(slowPollTimer);
          setSlowPoll(false);
          if (!active()) return;
          if (!res.ok) return fail(res.error);
          if (res.status === "authenticated") {
            stop();
          } else if (res.status === "pending" && Date.now() < expiresAt) {
            recoverStaleReuse = false;
            pollTimer = globalThis.setTimeout(poll, pollInterval);
          } else if (recoverStaleReuse && (res.status === "expired" || res.status === "consumed")) {
            recoverStaleReuse = false;
            props.adapter.clearCachedQrSession?.(qr.sessionId);
            stop();
            retry();
          } else {
            expired();
          }
        }

        if (
          import.meta.env.DEV &&
          props.devMode &&
          qr.devMock &&
          qr.devScene &&
          props.adapter.simulateLocalScan &&
          isLocalDevHostname()
        ) {
          const simulateLocalScan = props.adapter.simulateLocalScan;
          setState({
            status: "local",
            login: async () => {
              if (!active() || state().status !== "local") return;
              setState({ status: "signing-in" });
              if (Date.now() >= expiresAt) {
                const fresh = await props.adapter.startQrLogin({ signal, forceRefresh: true });
                if (!active()) return;
                if (!fresh.ok) return fail(fresh.error);
                qr = fresh.qr;
                expiresAt = fresh.expiresAt;
              }
              if (!qr.devMock || !qr.devScene) return fail("本地模拟登录未开启");
              const scanned = await simulateLocalScan(qr.devScene, signal);
              if (!scanned) {
                props.adapter.clearCachedQrSession?.(qr.sessionId);
                return fail("模拟登录失败，请刷新后重试");
              }
              await poll();
            },
          });
          return;
        }

        if (qr.devMock || !qr.qrUrl.startsWith("https://")) return fail("微信扫码暂不可用");
        setState({
          status: "ready",
          url: qr.qrUrl,
          onError: () => {
            props.adapter.clearCachedQrSession?.(qr.sessionId);
            fail("二维码加载失败");
          },
        });
        setRemaining(Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)));
        countdown = globalThis.setInterval(() => {
          const seconds = Math.ceil((expiresAt - Date.now()) / 1000);
          if (seconds <= 0) {
            if (pollInFlight) {
              setRemaining(0);
              return;
            }
            return expired();
          }
          setRemaining(seconds);
        }, 1000);
        if (reused) {
          void poll();
        } else {
          pollTimer = globalThis.setTimeout(poll, pollInterval);
        }
      }

      setSlowPoll(false);
      if (!req.forceRefresh) {
        const cached = props.adapter.getCachedQrSession?.();
        if (cached) {
          activateQr(cached.qr, cached.expiresAt, true);
          return stop;
        }
      }
      setState({ status: "loading" });
      void props.adapter.startQrLogin({ signal, forceRefresh: req.forceRefresh }).then((result) => {
        if (!active()) return;
        if (!result.ok) {
          if (
            import.meta.env.DEV &&
            props.devMode &&
            props.adapter.loginAsOfflineLocalUser &&
            (props.adapter.canOfflineLocalLogin?.(result.code) ?? false) &&
            isLocalDevHostname()
          ) {
            const loginOffline = props.adapter.loginAsOfflineLocalUser;
            setState({
              status: "local",
              login: () => {
                if (!active() || state().status !== "local") return;
                loginOffline();
              },
            });
            return;
          }
          return fail(result.error);
        }
        activateQr(result.qr, result.expiresAt, result.reused);
      });
      return stop;
    },
  );

  const ready = () => {
    const current = state();
    return current.status === "ready" ? current : undefined;
  };
  const error = () => {
    const current = state();
    return current.status === "error" ? current.message : "";
  };

  function login() {
    const current = state();
    if (current.status === "local") current.login();
  }

  const localPanel = import.meta.env.DEV
    ? () => (
        <Match
          when={props.devMode && (state().status === "local" || state().status === "signing-in")}
        >
          <AuthSampleQr badge={props.qrBadge} />
          <p class="mt-4 mb-0 text-sm font-medium text-st-foreground">本地模拟 · 二维码仅作示意</p>
        </Match>
      )
    : () => null;

  const localAction = import.meta.env.DEV
    ? () => (
        <Show
          when={props.devMode && (state().status === "local" || state().status === "signing-in")}
        >
          <span class="h-3 w-px bg-st-separator" aria-hidden="true" />
          <DialogActionButton
            mobile={props.mobile}
            type="button"
            variant="ghost"
            size="sm"
            class="st-auth-link text-st-subtle-foreground!"
            onClick={login}
            disabled={state().status === "signing-in"}
          >
            {state().status === "signing-in" ? "正在登录…" : "模拟登录"}
          </DialogActionButton>
        </Show>
      )
    : () => null;

  return (
    <div class="flex flex-col items-center">
      <Switch>
        <Match when={state().status === "loading"}>
          <div
            role="status"
            class="flex min-h-36 items-center justify-center gap-2 text-xs text-st-muted"
          >
            <RefreshIcon variant="duotone" loading class="size-4 shrink-0" />
            正在准备登录…
          </div>
        </Match>
        {localPanel()}
        <Match when={ready()}>
          {(current) => (
            <div class="flex flex-col items-center gap-3">
              <img
                src={current().url}
                alt="微信扫码登录二维码"
                class="st-auth-qr object-contain"
                onError={() => current().onError()}
              />
              <p class="m-0 text-xs text-st-muted tabular-nums">
                <Show when={slowPoll()} fallback={`微信扫一扫登录 · ${remaining()} 秒后失效`}>
                  <span role="status" class="inline-flex items-center gap-1.5">
                    <RefreshIcon
                      variant="duotone"
                      loading
                      class="size-3.5 shrink-0 text-st-accent-text"
                    />
                    {props.slowScanSyncHint}
                  </span>
                </Show>
              </p>
            </div>
          )}
        </Match>
        <Match when={error()}>
          <div class="flex min-h-36 flex-col items-center justify-center gap-3 text-center">
            <WarningCircleIcon variant="duotone" class="size-7 text-st-subtle-foreground" />
            <p role="alert" class="m-0 text-xs text-st-muted">
              {error()}
            </p>
            <DialogActionButton
              mobile={props.mobile}
              type="button"
              variant="secondary"
              onClick={retry}
              class="min-h-11"
            >
              <RefreshIcon variant="duotone" class="size-4 shrink-0" />
              刷新重试
            </DialogActionButton>
          </div>
        </Match>
      </Switch>
      <div class="mt-2 flex items-center justify-center gap-1">
        <DialogActionButton
          mobile={props.mobile}
          type="button"
          variant="ghost"
          size="sm"
          class="st-auth-link text-st-accent-text!"
          onClick={() => props.onUseCode()}
          disabled={state().status === "signing-in"}
        >
          使用登录码
        </DialogActionButton>
        {localAction()}
      </div>
    </div>
  );
}

function WeChatOAuthPanel(props: {
  mobile: boolean;
  oauthPrompt: string;
  adapter: WeChatAuthDialogAdapter;
  onUseCode: () => void;
}) {
  const [redirecting, setRedirecting] = createSignal(false);

  function startOAuth() {
    if (redirecting()) return;
    setRedirecting(true);
    const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const buildUrl = props.adapter.buildOAuthStartUrl ?? buildWeChatOAuthStartUrl;
    window.location.assign(buildUrl(returnTo));
  }

  return (
    <div class="flex flex-col items-center gap-4">
      <p class="m-0 text-center text-xs text-st-muted">{props.oauthPrompt}</p>
      <DialogActionButton
        mobile={props.mobile}
        type="button"
        variant="primary"
        size="md"
        class="min-h-11 w-full justify-center"
        disabled={redirecting()}
        onClick={startOAuth}
      >
        {redirecting() ? "正在前往微信…" : "微信一键登录"}
      </DialogActionButton>
      <DialogActionButton
        mobile={props.mobile}
        type="button"
        variant="ghost"
        size="sm"
        class="st-auth-link text-st-accent-text!"
        onClick={() => props.onUseCode()}
        disabled={redirecting()}
      >
        使用登录码
      </DialogActionButton>
    </div>
  );
}

export function WeChatAuthPanel(props: WeChatAuthPanelProps) {
  const studia = useOptionalStudia();
  const isMobile = () => props.mobile ?? studia?.platform() === "mobile";
  const inWeChat = () => props.inWeChatBrowser ?? isWeChatBrowser();
  const [codeOverride, setCodeOverride] = createSignal<boolean | null>(null);
  const useCode = () => codeOverride() ?? (isMobile() && !inWeChat());
  const setUseCode = (next: boolean) => setCodeOverride(next);

  const active = () => props.active ?? true;
  const title = () => props.title ?? "欢迎回来";
  const srTitlePrefix = () => props.srTitlePrefix ?? `登录${props.brandName}，`;
  const subtitle = () => props.description ?? "同步你的题单、笔记和学习进度";
  const officialAccountName = () => props.officialAccountName ?? "大观园";
  const oauthPrompt = () => props.oauthPrompt ?? `使用当前微信账号一键登录${props.brandName}`;
  const slowSyncHint = () => props.slowSyncHint ?? "首次登录可能正在同步历史学习记录，请稍候…";
  const slowScanSyncHint = () =>
    props.slowScanSyncHint ?? "已扫码，正在登录并同步历史学习记录，请稍候…";
  const codeLength = () => props.codeLength ?? 6;
  const devMode = () => (import.meta.env.DEV ? (props.devMode ?? true) : false);

  return (
    <div class="st-auth-layout">
      <div class="st-auth-illustration">
        <div class="flex items-center gap-2 text-xl font-semibold tracking-tight text-st-foreground">
          {props.brandMark}
          <span>{props.brandName}</span>
        </div>
        <Show when={props.illustration}>{props.illustration}</Show>
        <p class="m-0 text-sm font-medium tracking-wide text-st-muted">{props.tagline}</p>
      </div>
      <div class="st-auth-face">
        <Show
          when={!isMobile()}
          fallback={
            <>
              <h2 class="st-auth-title m-0 font-semibold text-st-foreground">{title()}</h2>
              <p class="mt-2 mb-0 text-sm text-st-muted">{subtitle()}</p>
            </>
          }
        >
          <DialogTitle class="st-auth-title font-semibold text-st-foreground">
            <span class="sr-only">{srTitlePrefix()}</span>
            {title()}
          </DialogTitle>
          <DialogDescription class="mt-2 text-sm text-st-muted">{subtitle()}</DialogDescription>
        </Show>
        <div class="st-auth-body">
          <Show
            when={useCode()}
            fallback={
              <Show
                when={inWeChat()}
                fallback={
                  <QrLoginPanel
                    active={active()}
                    mobile={isMobile()}
                    adapter={props.adapter}
                    qrBadge={props.qrBadge ?? props.brandMark}
                    devMode={devMode()}
                    slowScanSyncHint={slowScanSyncHint()}
                    onUseCode={() => setUseCode(true)}
                  />
                }
              >
                <WeChatOAuthPanel
                  mobile={isMobile()}
                  oauthPrompt={oauthPrompt()}
                  adapter={props.adapter}
                  onUseCode={() => setUseCode(true)}
                />
              </Show>
            }
          >
            <CodeLoginForm
              mobile={isMobile()}
              adapter={props.adapter}
              codeLength={codeLength()}
              officialAccountName={officialAccountName()}
              slowSyncHint={slowSyncHint()}
            />
            <DialogActionButton
              mobile={isMobile()}
              type="button"
              variant="ghost"
              class="st-auth-link mt-3 self-center text-st-accent-text!"
              onClick={() => setUseCode(false)}
            >
              <ArrowLeftIcon variant="duotone" class="size-4" />{" "}
              {inWeChat()
                ? "返回微信一键登录"
                : isMobile()
                  ? "改用微信扫码（需另一台设备）"
                  : "返回微信扫码"}
            </DialogActionButton>
          </Show>
        </div>
      </div>
    </div>
  );
}

export function WeChatAuthDialog(props: WeChatAuthDialogProps) {
  const studia = useOptionalStudia();
  const isMobile = () => props.mobile ?? studia?.platform() === "mobile";
  const ariaLabel = () => props.ariaLabel ?? `登录${props.brandName}`;

  const panel = () => (
    <WeChatAuthPanel
      active={props.open}
      mobile={isMobile()}
      brandMark={props.brandMark}
      qrBadge={props.qrBadge}
      brandName={props.brandName}
      tagline={props.tagline}
      illustration={props.illustration}
      title={props.title}
      srTitlePrefix={props.srTitlePrefix}
      description={props.description}
      officialAccountName={props.officialAccountName}
      oauthPrompt={props.oauthPrompt}
      slowSyncHint={props.slowSyncHint}
      slowScanSyncHint={props.slowScanSyncHint}
      codeLength={props.codeLength}
      devMode={props.devMode}
      inWeChatBrowser={props.inWeChatBrowser}
      adapter={props.adapter}
    />
  );

  return (
    <Show
      when={isMobile()}
      fallback={
        <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
          <DialogBackdrop />
          <DialogContent
            class={
              props.dialogClass
                ? `st-auth-dialog relative ${props.dialogClass}`
                : "st-auth-dialog relative"
            }
          >
            <Show when={props.showCloseButton}>
              <DialogCloseButton label="关闭登录窗口" class="absolute top-3.5 right-3.5 z-10" />
            </Show>
            {panel()}
          </DialogContent>
        </Dialog>
      }
    >
      <MobileSheet
        open={props.open}
        onOpenChange={(next) => props.onOpenChange(next)}
        ariaLabel={ariaLabel()}
        class={props.sheetClass}
      >
        {panel()}
      </MobileSheet>
    </Show>
  );
}
