import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = process.cwd();
const tmpRoot = mkdtempSync(join(tmpdir(), "studia-pack-smoke-"));

function run(cmd, args, cwd, options = {}) {
  try {
    return execFileSync(cmd, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      ...options,
    });
  } catch (err) {
    const details = [err.stdout, err.stderr].filter(Boolean).join("\n");
    throw new Error(`${cmd} ${args.join(" ")} failed:\n${details}`, { cause: err });
  }
}

function readInstalledVersion(pkgName) {
  const pkgPath = join(ROOT, "node_modules", pkgName, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  return pkg.version;
}

try {
  // 1. Pack the publishable tarball into the temporary directory.
  const npmExec = process.env.npm_execpath;
  if (npmExec && /\.(?:m?js|cjs)$/i.test(npmExec)) {
    run(process.execPath, [npmExec, "pack", "--pack-destination", tmpRoot], ROOT);
  } else if (npmExec) {
    run(npmExec, ["pack", "--pack-destination", tmpRoot], ROOT);
  } else {
    run(
      process.platform === "win32" ? "pnpm.cmd" : "pnpm",
      ["pack", "--pack-destination", tmpRoot],
      ROOT,
      { shell: process.platform === "win32" },
    );
  }
  const tarballName = readdirSync(tmpRoot).find((file) => file.endsWith(".tgz"));
  if (!tarballName) {
    throw new Error("pnpm pack did not produce a .tgz archive");
  }
  const tarballPath = join(tmpRoot, tarballName);

  // 2. Create an isolated Solid 2 + Tailwind 4 + Vite consumer app.
  const consumerDir = join(tmpRoot, "consumer");
  const consumerSrc = join(consumerDir, "src");
  const consumerNodeModules = join(consumerDir, "node_modules");
  const packedStudiaDir = join(consumerNodeModules, "studia-ui");

  mkdirSync(consumerSrc, { recursive: true });
  mkdirSync(packedStudiaDir, { recursive: true });

  // 3. Extract the packed tarball into consumer/node_modules/studia-ui.
  run("tar", ["-xzf", tarballPath, "-C", packedStudiaDir, "--strip-components=1"], tmpRoot);

  // Guard against leaking repo-only directories into the published tarball.
  for (const forbidden of ["playground", "tests", "scripts"]) {
    if (existsSync(join(packedStudiaDir, forbidden))) {
      throw new Error(`Packed tarball unexpectedly contains ${forbidden}/`);
    }
  }

  // Ensure the consumer-facing @ui-sdk/core patch is shipped inside the tarball.
  const shippedPatchPath = join(packedStudiaDir, "patches/ui-sdk-core.patch");
  if (!existsSync(shippedPatchPath)) {
    throw new Error("Packed tarball is missing patches/ui-sdk-core.patch");
  }
  const shippedPatchText = readFileSync(shippedPatchPath, "utf8");
  if (!shippedPatchText.includes("formatToParts") || !shippedPatchText.includes("wasMeasured")) {
    throw new Error("Shipped patches/ui-sdk-core.patch is missing expected fixes");
  }

  // 4. Link host dependencies from the workspace node_modules (excluding studia-ui)
  // so the smoke build stays fast, offline-friendly, and does not mutate lockfiles.
  const rootNodeModules = join(ROOT, "node_modules");
  for (const entry of readdirSync(rootNodeModules)) {
    if (entry === "studia-ui") continue;
    symlinkSync(join(rootNodeModules, entry), join(consumerNodeModules, entry), "junction");
  }

  const hostPkg = {
    name: "studia-pack-smoke-consumer",
    private: true,
    type: "module",
    dependencies: {
      "@solidjs/web": readInstalledVersion("@solidjs/web"),
      "@ui-sdk/core": readInstalledVersion("@ui-sdk/core"),
      "@ui-sdk/solid": readInstalledVersion("@ui-sdk/solid"),
      "solid-js": readInstalledVersion("solid-js"),
      "studia-ui": `file:../${tarballName}`,
    },
    devDependencies: {
      "@solidjs/vite-plugin": readInstalledVersion("@solidjs/vite-plugin"),
      "@tailwindcss/vite": readInstalledVersion("@tailwindcss/vite"),
      tailwindcss: readInstalledVersion("tailwindcss"),
      typescript: readInstalledVersion("typescript"),
      vite: readInstalledVersion("vite"),
    },
  };
  writeFileSync(join(consumerDir, "package.json"), JSON.stringify(hostPkg, null, 2));

  writeFileSync(
    join(consumerDir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          jsx: "preserve",
          jsxImportSource: "@solidjs/web",
          target: "ESNext",
          module: "ESNext",
          moduleResolution: "bundler",
          strict: true,
          skipLibCheck: true,
          noEmit: true,
          types: ["vite/client"],
        },
        include: ["src"],
      },
      null,
      2,
    ),
  );

  writeFileSync(
    join(consumerDir, "vite.config.ts"),
    [
      'import solid from "@solidjs/vite-plugin";',
      'import tailwindcss from "@tailwindcss/vite";',
      'import { defineConfig } from "vite";',
      "",
      "export default defineConfig({",
      "  plugins: [solid(), tailwindcss()],",
      '  optimizeDeps: { exclude: ["@ui-sdk/core", "studia-ui"] },',
      '  ssr: { noExternal: ["studia-ui", "@ui-sdk/solid"] },',
      "});",
      "",
    ].join("\n"),
  );

  writeFileSync(
    join(consumerDir, "index.html"),
    [
      "<!doctype html>",
      '<html lang="en">',
      "  <head>",
      '    <meta charset="utf-8" />',
      "    <title>Studia Pack Smoke</title>",
      "  </head>",
      "  <body>",
      '    <div id="app"></div>',
      '    <script type="module" src="/src/main.tsx"></script>',
      "  </body>",
      "</html>",
      "",
    ].join("\n"),
  );

  writeFileSync(
    join(consumerSrc, "app.css"),
    [
      '@import "@ui-sdk/core/layer.css";',
      '@import "tailwindcss";',
      '@import "studia-ui/tailwind.css";',
      "",
    ].join("\n"),
  );

  writeFileSync(
    join(consumerSrc, "main.tsx"),
    [
      'import { render } from "@solidjs/web";',
      'import { createStepAnnouncer, handleDirectionalKeyStep, StepLiveRegion } from "studia-ui/a11y";',
      'import { AvatarPresetPicker, Button, CommandScopeBar, UserAvatar } from "studia-ui";',
      'import { BrandMark } from "studia-ui/brand";',
      'import { AiByokForm, AiSettingsSection, createAiServiceStore } from "studia-ui/ai";',
      'import { normalizeByokEndpointBinding, requestOpenAiCompletionStream } from "studia-ui/ai/core";',
      'import { AuthSampleQr, WeChatAuthDialog } from "studia-ui/auth";',
      'import { createDefaultWeChatAuthAdapter, createWeChatAuthHttpAdapter, validateWeChatLoginCode } from "studia-ui/auth/core";',
      'import { parseAuthUser } from "studia-ui/auth/user";',
      'import { BillingCenterDialog } from "studia-ui/billing";',
      'import { computeBillingDebtShortfall, formatCny, isBeijingOffPeakAt } from "studia-ui/billing/core";',
      'import { CountdownCard, MetricCard } from "studia-ui/cards";',
      "import {",
      "  ChatAgentPlan,",
      "  ChatApprovalCard,",
      "  ChatAssistantMessage,",
      "  ChatAttachmentList,",
      "  ChatBranchPicker,",
      "  ChatComposer,",
      "  ChatContextMeter,",
      "  ChatDataTable,",
      "  ChatElicitationForm,",
      "  ChatFloatingDock,",
      "  ChatFollowUpSuggestions,",
      "  ChatInlinePanel,",
      "  ChatInlinePromptsDialog,",
      "  ChatOptionList,",
      "  ChatPageLayout,",
      "  ChatQuotePreview,",
      "  ChatSessionList,",
      "  ChatSources,",
      "  ChatStarterGrid,",
      "  ChatThread,",
      "  ChatTokenComposer,",
      "  ChatToolCall,",
      "  ChatToolGroup,",
      "  ChatUserMessage,",
      "  createChatStickToBottom,",
      "  createInlinePromptsStore,",
      "  isSafeChatHref,",
      '} from "studia-ui/chat";',
      'import { DatePicker } from "studia-ui/date-picker";',
      'import { ConfirmDialogHost, Dialog } from "studia-ui/dialog";',
      'import { createConfirmController, createDismissGuard } from "studia-ui/dialog/confirm";',
      'import { SearchIcon } from "studia-ui/icons";',
      'import { KubaiIcon, createKubaiIcon } from "studia-ui/icons/kubai";',
      'import { line, lineStill } from "studia-ui/icons/kubai/core";',
      'import { Input } from "studia-ui/input";',
      'import { Menu } from "studia-ui/menu";',
      'import { Meter } from "studia-ui/meter";',
      'import { NavigationBar } from "studia-ui/navigation-bar";',
      'import { liquidGlass } from "studia-ui/optics";',
      "import {",
      "  computeLiquidGlassSample,",
      "  detectSvgBackdropSupport,",
      "  evaluateOpticsSupport,",
      "  type BrowserCapabilityInput,",
      '} from "studia-ui/optics/math";',
      'import { Popover } from "studia-ui/popover";',
      'import { StudiaProvider, useStudia } from "studia-ui/provider";',
      'import { SearchableSelect } from "studia-ui/select";',
      'import { Slider } from "studia-ui/slider";',
      'import { AppBootScreen, createScopedSelection, FeedbackDialog, formatNotificationBadge, initAutoHideScrollbars, NotificationInboxPopover, OverlayBoundary, ProfileEditDialog, SelectableListHeader, SettingChoiceMenu, SidebarAccountControl, SidebarNavAction, SidebarNavItem, ViewTabs } from "studia-ui/shell";',
      'import { AutoBatchSentinel, createAutoBatch, VirtualList } from "studia-ui/virtual-list";',
      'import { ImageUploadPickerButton, ImageUploadTrigger } from "studia-ui/media";',
      'import { Switch } from "studia-ui/switch";',
      'import { TabBar } from "studia-ui/tab-bar";',
      'import { Toggle } from "studia-ui/toggle";',
      'import { Toolbar } from "studia-ui/toolbar";',
      'import "./app.css";',
      "",
      "const capabilityProbe: BrowserCapabilityInput = {",
      "  hasWindow: true,",
      "  supportsUrlBackdrop: true,",
      '  userAgent: "Chrome/130.0.0.0",',
      "  reducedMotion: false,",
      "  reducedTransparency: false,",
      "};",
      "",
      "const exportedRefs = [",
      "  AvatarPresetPicker,",
      "  BrandMark,",
      "  UserAvatar,",
      "  CommandScopeBar,",
      "  ConfirmDialogHost,",
      "  createConfirmController,",
      "  createDismissGuard,",
      "  DatePicker,",
      "  Dialog,",
      "  Input,",
      "  Menu,",
      "  Meter,",
      "  NavigationBar,",
      "  Popover,",
      "  SearchableSelect,",
      "  Slider,",
      "  Switch,",
      "  TabBar,",
      "  Toggle,",
      "  Toolbar,",
      "  CountdownCard,",
      "  MetricCard,",
      "  ChatAgentPlan,",
      "  ChatApprovalCard,",
      "  ChatAssistantMessage,",
      "  ChatAttachmentList,",
      "  ChatBranchPicker,",
      "  ChatComposer,",
      "  ChatContextMeter,",
      "  ChatDataTable,",
      "  ChatElicitationForm,",
      "  ChatFloatingDock,",
      "  ChatFollowUpSuggestions,",
      "  ChatInlinePanel,",
      "  ChatInlinePromptsDialog,",
      "  ChatOptionList,",
      "  ChatPageLayout,",
      "  ChatQuotePreview,",
      "  ChatSessionList,",
      "  ChatSources,",
      "  ChatStarterGrid,",
      "  ChatThread,",
      "  ChatTokenComposer,",
      "  ChatToolCall,",
      "  ChatToolGroup,",
      "  ChatUserMessage,",
      "  createChatStickToBottom,",
      "  createInlinePromptsStore,",
      "  isSafeChatHref,",
      "  AiByokForm,",
      "  AiSettingsSection,",
      "  createAiServiceStore,",
      "  normalizeByokEndpointBinding,",
      "  requestOpenAiCompletionStream,",
      "  AuthSampleQr,",
      "  WeChatAuthDialog,",
      "  createDefaultWeChatAuthAdapter,",
      "  createWeChatAuthHttpAdapter,",
      "  parseAuthUser,",
      "  validateWeChatLoginCode,",
      "  BillingCenterDialog,",
      "  computeBillingDebtShortfall,",
      "  formatCny,",
      "  isBeijingOffPeakAt,",
      "  createStepAnnouncer,",
      "  handleDirectionalKeyStep,",
      "  StepLiveRegion,",
      "  KubaiIcon,",
      "  createKubaiIcon,",
      '  lineStill(line("smoke", { w: { "2": { o: [{ key: "line", k: "line", d: "M4 12H20" }], f: [{ key: "line", k: "line", d: "M4 12H20" }] } } }).line!, { size: 24 }),',
      "  AppBootScreen,",
      "  AutoBatchSentinel,",
      "  createAutoBatch,",
      "  createScopedSelection,",
      "  FeedbackDialog,",
      "  OverlayBoundary,",
      "  ProfileEditDialog,",
      "  SelectableListHeader,",
      "  SettingChoiceMenu,",
      "  ViewTabs,",
      "  VirtualList,",
      "  formatNotificationBadge,",
      "  NotificationInboxPopover,",
      "  SidebarAccountControl,",
      "  SidebarNavItem,",
      "  SidebarNavAction,",
      "  initAutoHideScrollbars,",
      "  ImageUploadTrigger,",
      "  ImageUploadPickerButton,",
      "  liquidGlass,",
      "  computeLiquidGlassSample,",
      "  detectSvgBackdropSupport,",
      "  evaluateOpticsSupport(capabilityProbe),",
      "];",
      "void exportedRefs;",
      "",
      "function Inner() {",
      "  const studia = useStudia();",
      "  return (",
      '    <main class="p-4">',
      "      <Button>",
      "        <SearchIcon />",
      "        <span>{studia.platform()}</span>",
      "      </Button>",
      "    </main>",
      "  );",
      "}",
      "",
      "function App() {",
      "  return (",
      "    <StudiaProvider>",
      "      <Inner />",
      "    </StudiaProvider>",
      "  );",
      "}",
      "",
      'const root = document.getElementById("app");',
      "if (root) {",
      "  render(() => <App />, root);",
      "}",
      "",
    ].join("\n"),
  );

  // 5. Typecheck and build the isolated consumer app.
  const tscBin = resolve(consumerNodeModules, "typescript/bin/tsc");
  const viteBin = resolve(consumerNodeModules, "vite/bin/vite.js");

  run(process.execPath, [tscBin, "--noEmit"], consumerDir);
  run(process.execPath, [viteBin, "build"], consumerDir);

  const assetsDir = join(consumerDir, "dist", "assets");
  const assets = existsSync(assetsDir) ? readdirSync(assetsDir) : [];
  const hasJs = assets.some((file) => file.endsWith(".js"));
  const css = assets
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(assetsDir, file), "utf8"))
    .join("\n");
  if (!hasJs || !css) {
    throw new Error(
      `Expected both JS and CSS assets in consumer dist/assets, found: ${assets.join(", ")}`,
    );
  }

  if (!css.includes(".border-st-border-strong") || !css.includes(".bg-st-destructive-bg\\/50")) {
    throw new Error(
      "Bento edit styles are missing from the packed CSS. Map --color-st-border-strong and --color-st-destructive-bg in src/styles/theme.css.",
    );
  }
  if (!css.includes(".st-auth-dialog") || !css.includes(".st-auth-qr")) {
    throw new Error(
      "Auth styles are missing from the packed CSS. Check src/styles/auth.css import in src/styles/tailwind.css.",
    );
  }
  if (
    !css.includes(".st-chat-dock-panel") ||
    !css.includes(".st-chat-table-wrap") ||
    !css.includes(".st-chat-inline-panel")
  ) {
    throw new Error(
      "Chat styles are missing from the packed CSS. Check src/styles/chat.css import in src/styles/tailwind.css.",
    );
  }

  console.log(`Studia pack smoke check passed (${tarballName}, ${assets.length} built assets).`);
} finally {
  rmSync(tmpRoot, { recursive: true, force: true });
}
