---
name: studia-icons
description: "在 Studia 组件库（studia-ui/icons）中设计、重绘、对齐或审查功能图标时使用：严格遵循 24×24 整数网格、统一偶数 stroke-width: 2、duotone（双态实色）与 luminous（炫彩线性渐变）几何同步、纯 CSS 语义微动效，以及 scripts/check-icons.mjs 静态门禁。"
---

# Studia 功能图标编写规范（`studia-ui/icons`）

## 1. 文件落点与同步清单

> 当前产品策略下图标总数随大观园 2.0 全量接入及缺口补齐维护在 109 个，仅在确有新增或替换需求时扩展。

- 公共外壳：`src/icons/IconBase.tsx`（固定 `viewBox="0 0 24 24"`）
- 图标实现：双态组件 `src/icons/<module>.tsx` 与炫彩组件 `src/icons/luminous<Module>.tsx` 成对维护，保持几何与中心一致
- 注册与类型：`src/icons/types.ts`、`src/icons/registry.tsx`、`src/icons/index.ts`
- 样式与动效：`src/styles/icons.css`（纯 CSS 过渡与关键帧，零 JS 动效运行时）
- 示例与回归：`playground/src/IconsShowcase.tsx`、`tests/icons.test.tsx`

## 2. 24×24 画布、视觉等重与光学对齐

- **画布边界**：所有几何与端点严格落在 `[1..23]` 安全区内，常规内容主区域控制在 `2..22`（`20×20` 活动区）。
- **整像素对齐**：统一采用偶数 `stroke-width: 2`。非旋转直角 `<rect>`（宽高 `≥ 4`）、水平/垂直 `<line>` 及正交 `H`/`V`/`L` 路径段对齐整像素坐标；宽居中矩形（`width ≥ 10`）须严格对称于画布中线 `cx = 12`。
- **禁用小数位移**：禁止使用含小数坐标的 `<g transform="translate(...)">` 包裹修正，必须直接调整底层几何坐标。
- **视觉等重尺度**：按图标外形选用匹配的基准体量，避免圆显得小、方块显得臃肿：
  - 圆形轮廓：`Ø20`（圆心 `(12, 12)`）
  - 正方形轮廓：`18×18`（`3..21`）
  - 横向矩形：`20×16`（`x: 2..22, y: 4..20`）
  - 竖向矩形：`16×20`（`x: 4..20, y: 2..22`）
  - 斜置与自由轮廓：`20×20`（`2..22`）
- **光学居中原则**：以人眼视觉重心而非数学外框居中。非对称锐角（星形、箭头、火焰、纸飞机）允许尖端微探参考线以平衡视觉面积；带底座/底边立放的物体稳落底线，不向上硬提导致悬空感；容器内部构件以主舱体居中，不算外凸提手或顶盖。

## 3. 结构克制与辨识度

- **层级分配**：绘制前先明确主体 `primary`、辅助 `secondary`、细节 `detail` 三层；单块面上装饰线不超过 2–3 条，主体始终保留充足面积，不为辅助角标压扁或变形。
- **笔画衔接**：一条线的端点接向另一笔画时止于目标中线，圆头不得穿出目标外缘；弧形箭头的两翼须沿尖端圆弧切线对称展开，避免误读成对勾。
- **小字号防粘连**：必须在 `16px` 渲染下确认缝隙清晰不糊（如书页横线保持稀疏、铃铛需有铃锤区分于餐盖、双柱与单栋建筑区分轮廓），宁可简化部件也不堆砌细碎线段。

## 4. `duotone` 与 `luminous` 规范

- **`duotone`（默认双态）**：
  - 严禁出现 `<defs>`；全部 `stroke-width` 统一为 `2`。
  - 次级辅助线与轴线使用实色 `color-mix(in srgb, currentColor <比例>, var(--st-surface))` 并保持 `stroke-opacity: 1`，禁止半透明灰线叠色发浑。
  - 遮罩前层表面（如卡片、文档前页）使用不透明浅底填充（静息 `6%` / 激活 `14%` 的 `color-mix`），遵循深色核心轮廓压在浅色辅线之上、同一物体不拆杂色的原则。
- **`luminous`（炫彩）**：
  - 每个 `*Luminous()` 必须调用 `nextIconUid()` 生成唯一渐变与裁切 ID。
  - 仅使用线性渐变 `<linearGradient>`，禁止 `<radialGradient>` 浑浊扩散、禁止对 `.st-ic-lum-root` 做整体缩放。
  - 描边全部显式使用 `stroke-width="2"`，纯填充外轮廓须向外补偿对齐双态 `stroke-width: 2` 的实际渲染外框（即每侧外扩 `1px` 或补同渐变 `stroke-width="2"`），由 `scripts/check-icons.mjs` 自动校验。

## 5. 纯 CSS 语义微动效

- 在 `src/styles/icons.css` 通过 `data-st-anim="true"` 与 `data-st-loading="true"` 驱动纯 CSS `@keyframes`：
  - 动效优先模拟物体现实动作（掀盖、描边书写、摆铃、翻牌、指针旋转），避免千篇一律的整图缩放。
  - 周期旋转类的旋转角度须与图形对称阶重合（如正六边形 `60°`、五角星 `72°`），非旋转对称图形改用轻幅度倾角回弹，确保收尾不跳帧。
  - 全部动画与过渡必须覆盖在 `@media (prefers-reduced-motion: reduce)` 下平滑降级（加载态保留静态呼吸降级）。

## 6. 验证清单

1. 运行 `pnpm format && pnpm check`（自动执行 `scripts/check-icons.mjs` 静态门禁与 `tests/icons.test.tsx`，确保退出码 `0`）。
2. 在 Playground「图标系统」面板实测 `16px` 与 `24px` × 浅色与深色 × `双层线框` 与 `多彩图标`，肉眼复核光学对称、边缘锐利与整体协调度。
