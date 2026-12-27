# AGENTS.md

## 1. 项目目标与文档职责

Studia（`studia-ui`）是面向 SolidJS 2 的基础组件与学习工具组件库，采用 `@ui-sdk/solid` 与 Tailwind CSS 4。桌面和移动布局共用公开 API。默认使用实色，按需开启玻璃效果，学习工具通过独立子入口提供。组件命名与默认行为保持平台中立。

开始任务前阅读本文件；涉及产品范围与 API 时阅读 [PRODUCT.md](PRODUCT.md)，涉及视觉、布局、材质时阅读 [DESIGN.md](DESIGN.md)。三份文档分别管理工程行为、产品决策和设计规范，不重复维护同一规则。用户明确指令优先；发现文档与代码冲突时，说明差异并修正对应事实，不自行扩大需求。

## 2. 技术栈与边界

- 使用 SolidJS 2、TypeScript（严格类型）、`@ui-sdk/solid`、`@ui-sdk/core`、Tailwind CSS 4、CSS Variables、Vite。`solid-js` 与 `@solidjs/web` 均使用兼容的 2.x 版本。
- UI SDK 负责已有的状态、键盘、焦点、表单语义、ARIA、弹层及手势能力；本库负责组件组合、设计、平台适配与文档。原生 HTML 能满足需求时，直接使用原生语义元素。
- UI SDK 仍处于 Beta。锁定已验证的版本与 lockfile；升级必须独立检查 API 变化、双端交互和构建结果，不为了追新而升级。
- 使用 UI SDK 前，若已安装 `ui-sdk` skill，先遵循它；阅读 `node_modules/@ui-sdk/solid/docs/llms.txt`。创建自定义组件前，按需查阅同目录 `core.md`、`rendering.md` 及组件文档；文件缺失时查官方文档。不要猜测 API 或套用 Solid 1 / React 写法。
- 按组件子路径导入 UI SDK；保持单一 `@ui-sdk/core` 实例。Vite 开发配置遵循官方建议，将 `@ui-sdk/core` 放入 `optimizeDeps.exclude`。基础 CSS 是否引入、层级与顺序按实际组件需求和当前官方文档核对；不要盲目覆盖驱动交互的样式。
- 不引入 React、Base UI、Kobalte、corvu 或其他重复的 Headless UI；不引入第三方图标库（可选功能图标由零依赖子入口 `studia-ui/icons` 提供）。不默认引入动画库、CVA、tailwind-variants、CSS-in-JS、全局状态库、Token 生成器或复杂构建系统。确有缺口时先说明原因。

## 3. 复用优先

每次实现组件前按以下顺序检查：浏览器原生能力 → UI SDK 对应组件/行为 → 仓库现有组件与样式 → Solid UI 等参考源码 → 最小必要的自定义实现。

| 参考                                                                        | 借鉴内容                              | 不应照搬                             |
| --------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------ |
| [Solid UI](https://github.com/stefan-karger/solid-ui)                       | Solid 2 + UI SDK 组合、类型、状态样式 | shadcn 默认视觉、CLI、完整 registry  |
| [applecn](https://github.com/STiXzoOR/applecn)                              | Apple HIG 研究、语义 Token、平台差异  | React/Base UI、图标及 Token 生成工程 |
| [Puppertino](https://github.com/codedgar/Puppertino)                        | 双端 CSS、控件形态、材质与降级        | 整套 CSS 框架、重复的 JS 行为        |
| [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/) | 设计原则与平台交互                    | 专有资产、系统控件的逐像素复制       |

参考项目不作为运行时依赖。复用前检查当前提交的 LICENSE、文件级版权和第三方资产条款；保留需要的许可证全文及版权声明，记录来源 URL、提交或版本及实际复用文件到 `THIRD_PARTY_NOTICES.md`（首次实际复用时建立）。MIT 不代表可以无条件使用仓库内所有素材。不要重新发布 Apple 专有字体、SF Symbols 或系统 artwork。

## 4. 组件开发规则

- 保持一个公开组件 API、一个状态模型；桌面和移动端共用公开接口。优先组合 UI SDK 原生 parts，保留受控/非受控语义、事件、ref、children、表单和无障碍能力，不丢失原有属性。
- 采用 Solid 2 当前官方响应式与 JSX API；状态尽可能就近维护。不要为已有底层状态建立镜像状态或多余 effect；避免破坏 props 的响应式。以安装版本类型与文档为准。
- 类型明确，按需导出，保持命名一致；不以 `any` 或类型断言掩盖不兼容。复杂组件优先组合式 API，不制造封装层链条。
- 先用 CSS Variables 处理视觉差异，再用 UI SDK 原生 presentation 处理行为差异，只有结构确实不同才分支。适配器应当轻薄；手动平台覆盖必须与主题及弹层一致。
- 统一使用 `--st-*` 语义变量（容器作用域 `data-platform`、`data-theme`、`data-material`、`data-accent`、`data-optics`），Tailwind 4 `@theme inline` 映射可公开的语义工具类（`*-st-*`）；重复视觉参数优先提取 Token，具体例外保留组件局部样式。不动态拼接 Tailwind 无法静态识别的类名；使用完整静态类或 CSS 变量。
- 不覆盖 UI SDK 的关键状态、焦点、浮动定位、拖拽与 transition 生命周期属性。弹层尤其注意 portal、层级、滚动锁定、安全区与拖动位移。
- 所有平台保留键盘和焦点能力；不靠 hover 才能完成操作，不用无语义 div 模拟按钮。默认保持可访问名称、禁用态、焦点可见及错误提示。
- 不进行与任务无关的重构、批量格式化、依赖升级或文件删除。单 agent 完成一个紧凑任务即可；不要为了流程产生额外方案文档。

## 5. 工程结构与发布

初始推荐单包仓库：

```text
src/
  components/       # 33 个精选通用原语及 Shell / DocumentCropper / VirtualList 独立子入口
  cards/            # studia-ui/cards 8 个数据卡片模板 + Bento 网格编排器
  study/            # studia-ui/study 计时器、条形码与无头选项排版/排除手势原语
  media/            # studia-ui/media 拖拽粘贴上传区、图片灯箱、缩略图条带与文档图像列表
  mobile/           # studia-ui/mobile 移动端液态玻璃、列表、搜索胶囊、筛选条与子页面
  icons/            # studia-ui/icons 120 个零依赖双态与微动效图标组件
  styles/           # tokens、主题、表面、材质、UI SDK 皮肤、移动端、图标、数据卡片、学习样式与 Tailwind 映射
  provider/         # 最小的平台/主题配置及上下文
  optics/           # 渐进式 SVG 折射与阻尼弹簧原语
  index.ts          # 核心公开导出
playground/         # 分类化双端交互预览（核心组件 + 数据卡片 / 学习 / 图标扩展）
tests/              # 关键交互、状态逻辑与回归测试
scripts/            # 静态门禁脚本（check-tokens.mjs、check-icons.mjs）
AGENTS.md
DESIGN.md
PRODUCT.md
```

- 当前 Solid 2 + Tailwind 4 宿主优先使用 `studia-ui/tailwind.css` 自动扫描包内源码。按需组合时使用 `@source`、`studia-ui/core.css` 和各模块样式。`studia-ui/styles.css` 保留核心和学习样式的组合。对外正式发布前提供不依赖 Tailwind 的预编译独立样式（隔离前缀、不注入全局 Preflight，且限制默认规则作用域）。
- `src/optics/` 为轻量级渐进增强引擎（零外部依赖的 SVG `feDisplacementMap` 折射与阻尼弹簧物理），仅在受支持浏览器且 `optics` 开启时作用于标志性交互控件，不引入 WebGL 或第三方动画库，不支持时自动无损退回纯 CSS 玻璃。
- 实际兼容性验证后才对外发布。常规 bug 修复直接提交并推送到 `main`，无需每次修改 `package.json` 版本号或打补丁 tag；下游宿主通过 `github:dongyu-will/studia#main` 追踪主干并用 `pnpm-lock.yaml` 锁定精确 commit SHA（通过 `pnpm up studia-ui` 同步更新），仅在破坏性 API 变更或里程碑节点才升级版本号并打 `vX.Y.Z` tag。

## 6. 验证与完成标准

- 先检查 `package.json` 中已有的命令，使用项目既定包管理器；运行与改动相关的类型检查、lint（若已有）、构建与 Playwright 测试。没有对应命令就如实说明，不虚构命令或结果。
- 新组件必须有真实可交互示例；覆盖桌面/移动 × 浅色/深色，按需验证 Auto、显式覆盖、触屏、键盘、表单、焦点回归、portal 和无障碍属性。
- 视觉改动在 Chromium 和 WebKit 的代表性视口检查；涉及手势、模糊、虚拟键盘或安全区时，尽可能验证真实 iOS Safari。模拟触屏不等同于真机测试。玻璃不可用时仍需清晰可用。
- 测试关注真实行为、公开契约、视觉回归与有价值的边界情况；不要为覆盖率堆砌低价值单测或整页无意义快照。
- 新增 API 必须同步 playground 示例及使用说明；改变正式设计决策更新 DESIGN.md，改变产品范围/API 决策更新 PRODUCT.md。普通修复不额外生成报告。
- 交付简述修改、验证结果、仍存在的风险及任何未获明确授权的关键决定。没有运行的测试明确写明；不以“已完成”代替验证。

## 7. 官方技术资料

- [UI SDK for Solid](https://ui-sdk.dev/docs/solid)
- [UI SDK Installation](https://ui-sdk.dev/docs/solid/installation)
- [UI SDK Dialog](https://ui-sdk.dev/docs/solid/components/dialog) / [Select](https://ui-sdk.dev/docs/solid/components/select)
- [Tailwind CSS Theme](https://tailwindcss.com/docs/theme) / [Preflight](https://tailwindcss.com/docs/preflight)

## 8. Studia 仓库现有约定

本仓库（**Studia**，`studia-ui`，MIT 协议）为面向 SolidJS 2 的开源基础组件与学习工具组件库，采用单包仓库结构（`src/`、`playground/`、`tests/`、`scripts/`）：

- **公开 API 形态**：统一自适应组件 API（`<StudiaProvider>`、`useStudia`、`<Button>`、`<Switch>` 等 33 个精选核心原语）与独立领域/模块子入口 `studia-ui/split-pane`、`studia-ui/file-dropzone`、`studia-ui/cards`、`studia-ui/study`、`studia-ui/icons`、`studia-ui/mobile`、`studia-ui/shell`、`studia-ui/media`、`studia-ui/document-cropper`、`studia-ui/virtual-list`，通用无头控件直接采用 `@ui-sdk/solid` + `studia-ui/ui-sdk.css`，不拆分为两套独立的桌面 / 移动公开组件库。
- **领域解耦（Domain-Agnostic Study Layer）**：`studia-ui/study` 仅封装学习交互与视觉语义，必须采用插槽（`JSX.Element`）和数据驱动 Props；严禁在库内硬编码特定考纲分类、FSRS/SM-2 排程计算、后端 Schema 或固定的 Markdown / LaTeX / 图标库依赖。
- **内容实色红线（Content Surface Redline）**：阅读正文、题干、选项与解析表面保持实色高对比，不对正文卡片使用毛玻璃或模糊；玻璃材质与 `optics` 按需作用于浮动导航、操作栏、弹层和控件指示器。
- **Solid 2.0 具体约束**：Never destructure `props`. Read reactive props inside JSX, `createMemo`, or 2-argument `createEffect(compute, apply)`. Use `<Show>` instead of early returns. Prefer `@ui-sdk/solid/*` primitives over bare interactive HTML elements.
- **图标零依赖（Icon Independence）**：`studia-ui` core must not depend on any third-party icon package (inline SVGs for default chrome + `JSX.Element` icon slots); optional feature icons live in zero-dependency `studia-ui/icons` (`24×24` integer grid, `stroke-width: 2`, guarded by `scripts/check-icons.mjs`).
- **CSS 规范（CSS Hygiene）**：Keep hex literals strictly in `src/styles/tokens.css`, keep Light/Dark parity across `--st-*` tokens, and wrap `:hover` rules in `@media (hover: hover) { ... }`.
- **验证门禁（Verification Gate）**：Run `pnpm format && pnpm check` (`typecheck` including root `*.config.ts`, repo-wide `oxlint .`, `check-tokens.mjs` across `src/styles` and `playground/src`, `check-icons.mjs`, `check-portal-scope.mjs`, repo-wide `oxfmt --check .` via `.oxfmtrc.json`, `vitest`, `vite build`, `test:pack`) before finishing edits. For browser E2E regression verification, run `pnpm test:e2e` (full Chromium/WebKit suite, matching CI) or `pnpm test:e2e:chromium` (Chromium-only).
