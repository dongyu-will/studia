---
name: studia-icons
description: "在 Studia 组件库（studia-ui/icons）中设计、重绘、对齐、添加微动效或审查功能图标时使用：遵循 24×24 整数网格、统一偶数 stroke-width: 2、hybrid/duotone/luminous 成对几何同步、icons-base.css/icons-motion.css 纯 CSS 语义微动效、scripts/check-icons.mjs 静态门禁与 Playground 多维视觉复核。"
---

# Studia 功能图标编写规范（`studia-ui/icons`）

## 1. 定位、模式与许可红线

- **零依赖图标子入口**：`studia-ui/icons` 面向 SolidJS 2，不依赖任何第三方图标库或 JS 动效运行时。当前共维护 **120** 个成对图标（13 个分类模块），仅在确有已验证的宿主需求（如大观园 2.0 接入或缺口补齐）时新增或替换，避免无依据扩编。
- **三种渲染模式（`variant`）**：
  - `hybrid`（默认）：非激活态渲染 `duotone`，`active` 时切换为 `luminous`。
  - `duotone`：强制锁定双层实色线框（不输出 `<defs>`）。
  - `luminous`：强制锁定线性渐变炫彩（输出 `<defs>` 与唯一 ID）。
- **许可边界**：Studia 采用 MIT 协议。严禁将源码可见（source-available）或限制性许可的图标 Skill、提示词规则文档或绘图引擎（例如 `kubai-icons` 的 Skill/引擎文本）复制、改写或翻译到本仓库。若确需参考允许的 MIT/ISC 开源图标资源，必须先遵循 `AGENTS.md` 第 3 节并记录来源到 `THIRD_PARTY_NOTICES.md`。

## 2. 文件落点与全链路同步清单

| 文件                                                            | 职责与同步要求                                                                                                                                                                                                   |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/icons/IconBase.tsx`                                        | 公共 SVG 外壳：固定 `viewBox="0 0 24 24"`，`size` 预设 `xs=14 / sm=16 / md=20 / lg=24`（写入 `--st-icon-size`），维护 `data-st-{icon,mode,active,loading,animated,anim}`                                         |
| `src/icons/uid.ts`                                              | `nextIconUid()` 生成并发渲染与 SSR 均无冲突的 `st-ic-<seq>` ID 前缀                                                                                                                                              |
| `src/icons/<category>.tsx` / `src/icons/luminous<Category>.tsx` | 13 个分类模块成对维护：`core`、`navigation`、`practice`、`study`、`workflow`、`workspace`、`insights`、`actions`、`utility`、`status`、`canvas`、`content`、`ui`；导出名严格对应 `<Name>Icon` ↔ `<Name>Luminous` |
| `src/icons/types.ts`                                            | 维护 `StudiaIconName`、`StudiaIconCategory`、`StudiaIconTone`、`StudiaIconProps`、`StudiaIconMeta`                                                                                                               |
| `src/icons/registry.tsx`                                        | 注册 `STUDIA_ICONS` 元数据、`supportsLoading` 标记及动态分发组件 `<StudiaIcon />`                                                                                                                                |
| `src/icons/index.ts`                                            | 导出具名图标组件、`STUDIA_ICONS`、`StudiaIcon` 与相关类型                                                                                                                                                        |
| `src/styles/icons.css`                                          | 样式入口，拆分为 `src/styles/icons-base.css`（共享图层原语）与 `src/styles/icons-motion.css`（逐图标微动效、关键帧与降级）                                                                                       |
| `playground/src/IconsShowcase.tsx`                              | 维护 `ICON_LABELS` 中英文名称，展示路由为 `#/components/icons-wall` 与 `#/components/icons-motion`                                                                                                               |
| `tests/icons.test.tsx`                                          | 断言图标总数、SSR 三模式渲染、`<defs>` ID 唯一性与 `<StudiaIcon />` 动态分发                                                                                                                                     |
| `scripts/check-icons.mjs`                                       | 静态门禁（接入 `pnpm check:icons`、`pnpm lint`、`pnpm check`），校验网格、线宽、CSS、唯一 ID 与双态外框一致性                                                                                                    |

## 3. 标准绘制与修改流程（7 步闭环）

1. **查重与必要性确认**：先查 `src/icons/types.ts` 与 `src/icons/registry.tsx`，确认无语义重复且确实需要新增/重绘。
2. **先定结构草案再写坐标**：确定外形基准模板（§4）、`primary` / `secondary` / `detail` 三层分配、物理微动效（动作语义、`durationMs`、`transform-origin`）；动手前先读 1–2 个结构最接近的现有图标对（如 `KnowledgeIcon`、`CopyIcon`、`CoinsIcon`、`LevelUpIcon`、`WingsShieldIcon`）。
3. **成对编写 `duotone` 与 `luminous`**：共用同一几何骨架、光学中心与绘制外框；仅在配色与层叠质感上区分。
4. **全链路注册与样式接入**：同步更新 `types.ts`、`registry.tsx`、`index.ts`、`icons-motion.css`、`IconsShowcase.tsx` 与 `tests/icons.test.tsx`。
5. **静态门禁清零**：先运行 `pnpm check:icons` 快速定位几何、CSS 或双态外框偏差，修复后再运行 `pnpm format && pnpm check`。
6. **Playground 多维视觉复核**：在浏览器中打开 `#/components/icons-wall` 与 `#/components/icons-motion`，按 §7 检查多尺寸、浅深色、三模式与动效状态。
7. **简洁交付说明**：说明新增/修改图标及含义、视觉与动效关键取舍、`pnpm check` 结果以及是否完成真实浏览器视觉复核。

## 4. 24×24 画布、视觉等重、像素对齐与结构克制

### 画布与整像素网格

- **安全边界**：所有几何与端点严格落在 `[1..23]` 安全区内，常规内容主区域控制在 `[2..22]`（`20×20` 活动区）。注意 `stroke-width: 2` 会向中心线两侧各外扩 `1px`，`path` 端点须严格在 `[0.8..23.2]` 内。
- **整数像素对齐**：`duotone` 下非旋转直角 `<rect>`（`width ≥ 4 && height ≥ 4`）、水平/垂直 `<line>` 及正交 `H`/`V`/`L` 路径段对齐整像素坐标；宽居中矩形（`width ≥ 10`，且中心接近 `12`）必须严格对称于画布中线 `cx = 12`。
- **禁用小数位移**：禁止使用含小数坐标的 `<g transform="translate(...)">` 包裹修正，必须直接调整底层几何坐标。

### 视觉等重基准模板

| 外形类别       | 基准尺寸 | 坐标范围             | 典型物体               |
| -------------- | -------- | -------------------- | ---------------------- |
| 圆形轮廓       | `Ø20`    | 圆心 `(12, 12)`      | 表盘、徽章圆环、状态圆 |
| 正方形轮廓     | `18×18`  | `3..21`              | 日历、窗口、卡片容器   |
| 横向矩形       | `20×16`  | `x: 2..22, y: 4..20` | 文件夹、分屏、信封     |
| 竖向矩形       | `16×20`  | `x: 4..20, y: 2..22` | 文档、试卷、竖向容器   |
| 斜置与自由轮廓 | `20×20`  | `2..22`              | 画笔、火箭、斜向工具   |

> 稀疏符号（如 `+`、`×`、`-`、省略点）按视觉重心适当收拢，避免撑满方框显得过大。

### 光学居中与小字号清晰度

- **光学居中**：以人眼视觉重心而非数学外框居中。非对称锐角（星形、箭头、火焰、纸飞机）允许尖端微探参考线以平衡面积；带底座/底边立放的物体稳落底线，不向上硬提导致悬空；容器内部构件以主舱体居中，忽略外凸提手或顶盖。
- **笔画衔接与间距**：线条接向另一笔画时止于目标中线，圆头不得穿出目标外缘。部件之间要么明确相连，要么留出 `≥ 1.5–2` 清晰缝隙，杜绝似碰非碰。
- **结构克制**：单块面上装饰线不超过 2–3 条，主体始终保留充足面积，不为辅助角标压扁主体。弧形箭头两翼沿尖端圆弧切线对称展开，避免误读成对勾。
- **前层遮挡**：卡片、文档前页等重叠前层表面使用不透明浅底填充遮挡下层线段，禁止半透明叠加发糊；所有改动均需在 `16px` 下确认缝隙可辨。

## 5. `duotone` 与 `luminous` 编码契约（对齐 `check-icons.mjs`）

### 共享样式原语（`src/styles/icons-base.css`）

- 轮廓与填充：`.st-ic-body`（主体描边 + `6%` 静息 / `14%` 激活填充）、`.st-ic-tint`（次级容器层）、`.st-ic-detail`（内部细节描边）、`.st-ic-stroke`（纯描边）、`.st-ic-stroke-muted`（`52%` 实色 `color-mix` 辅线）。
- 切割与辅助：`.st-ic-cut`（实色切割/徽标）、`.st-ic-cut-stroke`（实色 `stroke-width: 2` 切割线）、`.st-ic-halo`（低透明光晕）、`.st-ic-badge`（徽章底）、`.st-ic-heat-1` / `.st-ic-heat-2` / `.st-ic-heat-3`（热力色阶）。

### 模式约束

- **`duotone`（默认双态）**：
  - 严禁出现 `<defs>`；全部描边统一 `stroke-width: 2`。
  - `stroke-opacity` 仅允许 `0` 或 `1`；次级辅线统一使用实色 `color-mix(in srgb, currentColor <比例>, var(--st-surface, Canvas))`，禁止半透明灰线发浑。
  - 需要遮挡下层的前层表面（如 `.st-ic-copy-front`、`.st-ic-bank-front`、`.st-ic-review-card`）使用 `fill-opacity: 1` 配合 `6%` 静息 / `14%` 激活的 `color-mix` 实色底。
- **`luminous`（炫彩）**：
  - 每个 `*Luminous()` 必须调用 `nextIconUid()` 生成唯一 `<linearGradient>` / `<clipPath>` ID。
  - 仅使用线性渐变 `<linearGradient>`，禁止 `<radialGradient>` 浑浊扩散，禁止对 `.st-ic-lum-root` 使用 `transform: scale(...)`。
  - `tone: "accent"` 的炫彩图标渐变色应使用 `var(--st-icon-accent-{start,end,mid,soft,alt-start,alt-end}, <fallback>)`，确保随宿主 `data-accent`（如 `teal`）自动联动换色，同时保留独立使用时的色值回退。
  - 描边全部显式写 `stroke-width="2"`。纯填充外轮廓必须向外补偿对齐双态 `stroke-width: 2` 的绘制外框（每侧外扩 `1px`，或补充同渐变 `stroke="url(#...)" stroke-width="2" stroke-linejoin="round"`），确保 `scripts/check-icons.mjs` 外框一致性校验误差 `≤ 0.65`。
- **静态检查白名单提示**：`scripts/check-icons.mjs` 依据 `STROKED_CLASSES` 判定 `duotone` 元素是否带描边（并据此计算外扩 `1px` 的绘制外框）。新增自定义类名时，应同时组合共享描边基类（例如 `class="st-ic-body st-ic-my-part"`）或显式写 `stroke-width="2"`，避免外框比对误报。
- **Solid 2.0 组件规范**：禁止解构 `props`；直接将 `{...props}` 透传给 `<IconBase>`。纯装饰性图标省略 `label`（自动输出 `aria-hidden="true"`），语义独立图标传入 `label`（自动输出 `role="img"` 与 `aria-label`）。

## 6. 纯 CSS 语义微动效规范（`src/styles/icons-motion.css`）

- **触发机制**：仅由 `data-st-anim="true"`（单次触发，时长由 `<IconBase durationMs={...}>` 控制，默认 `560ms`）与 `data-st-loading="true"`（持续加载态，需同步在 `registry.tsx` 标记 `supportsLoading: true`）驱动纯 CSS `transition` 与 `@keyframes`，零 JS 动效运行时。
- **语义与物理感**：动作优先贴合物体现实物理（掀盖、翻页、铃身摆动加铃锤相位滞后、路径描边书写、指针走格），避免千篇一律的整图缩放。
- **对称阶与原点**：周期旋转类的旋转角度须与图形对称阶重合（如六边形 `60°`、五角星 `72°`、三瓣 `120°`），非旋转对称图形改用轻幅度倾角回弹以确保收尾不跳帧。所有转动/形变显式指定 `24×24` 坐标系下的 `transform-origin`；虽然 `.st-icon` 为 `overflow: visible`，弹性过冲仍须克制，避免与邻近文字或边框碰撞。
- **无障碍与独立样式安全**：
  - 所有新增 `[data-st-loading="true"]` 持续动画必须在 `src/styles/icons-motion.css` 末尾的 `@media (prefers-reduced-motion: reduce)` 中显式停用或降级为静态呈现。
  - 独立样式文件中引用 `--st-*` 变量时必须提供回退值（如 `var(--st-surface, Canvas)`），满足 `check-icons.mjs` 检查。
  - 任何 `:hover` 样式规则必须包裹在 `@media (hover: hover) { ... }` 内。

## 7. 分层验证清单

1. **快速静态门禁**：`pnpm check:icons`（核查 `viewBox`、偶数线宽、`stroke-opacity`、CSS 变量回退、整数网格、唯一 ID 与 `duotone`/`luminous` 外框一致）。
2. **全量仓库门禁**：`pnpm format && pnpm check`（覆盖 `typecheck`、`oxlint`、`check-tokens`、`check-icons`、`check-portal-scope`、`oxfmt --check`、`vitest`、`vite build`、`test:pack`，须全部退出码 `0`）。
3. **Playground 多维视觉复核**：启动本地预览（优先用 `ego-browser` 或 Playwright）访问 `#/components/icons-wall` 与 `#/components/icons-motion`，交叉检查：
   - 尺寸：`16px`、`20px`、`24px`（确认 `16px` 缝隙锐利不糊）。
   - 主题：浅色 × 深色（确认 `color-mix` 辅线与遮罩底色对比清晰）。
   - 模式：`Hybrid`、`Duotone`、`Luminous`（确认切换时外框尺寸与视觉中心零跳动）。
   - 动效：静息、激活、单次触发、加载态（确认收尾平稳）及 `prefers-reduced-motion: reduce` 降级表现。

## 8. `studia-ui/icons/kubai`（轻量 MIT 引擎与按需同步）

Studia 在 `src/icons/kubai/` 仅保留基于 `kubai-icons` MIT 核心（`packages/core/src/*`）分叉的 SolidJS 2.0 弹簧动效引擎与声明式适配器（子入口 `studia-ui/icons/kubai` 与纯 TS 核心 `studia-ui/icons/kubai/core`），不默认批量导入上游全量图标：

- **按需同步 MIT 图标**：执行 `pnpm sync:kubai-icons -- --icons bell,shield,knowledge=book-open-text`（可选 `--style line|duotone`、`--out <dir>`、`--source <dir>`），为每个指定图标生成独立可摇树的 `src/icons/kubai/synced/<name>.ts` 模块；脚本会校验 `licenses/LICENSE-ICONS` 存在并拒绝同步非 MIT 目录（绝不复制 `SKILL.md`、`PROMPT.md`、`styles/`、`packages/style/`）。
- **直接消费**：用 `createKubaiIcon("Bell", kubaiBell)` 或 `<KubaiIcon icon={...} />` 渲染任意按需同步或自定义的 `KubaiIconData`。
- **浅深色适配与声明式渲染**：`core/line.ts` 与 `core/duotone.ts` 默认将 `--kl-bg` / `--kd-b` 回退到 `var(--st-surface, Canvas)`；`KubaiIcon.tsx` 通过 `parseSvgFragment` 声明式渲染原生 SVG 标签（禁用 `innerHTML`，兼容 Solid 2.0 与 SSR）。
