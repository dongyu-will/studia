import type { JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import {
  Button,
  readViewportMetrics,
  resolvePlatform,
  SegmentedControl,
  SegmentedControlItem,
  StudiaProvider,
  useStudia,
} from "studia-ui";
import type { MaterialMode, ResolvedPlatform } from "studia-ui";
import type { ExamplePlatformMode } from "./CatalogDirectory";
import { MonitorIcon, SmartphoneIcon } from "./ChromeIcons";
import "./ExampleStage.css";
import { t } from "./language";
import { PgBadge } from "./PlaygroundPrimitives";

export interface ExampleStageProps {
  id: string;
  title: string;
  subtitle?: string;
  platform: ExamplePlatformMode;
  headingLevel?: "h1" | "h2";
  showMaterialControls?: boolean;
  children: JSX.Element;
}

export function ExampleStage(props: ExampleStageProps) {
  const outer = useStudia();
  const [stagePlatform, setStagePlatform] = createSignal<ResolvedPlatform>(
    resolvePlatform("auto", readViewportMetrics()),
  );
  const [stageMaterialOverride, setStageMaterialOverride] = createSignal<MaterialMode>();
  const [stageOptics, setStageOptics] = createSignal(true);

  const stageMaterial = (): MaterialMode => {
    if (!props.showMaterialControls) return "solid";
    return stageMaterialOverride() ?? (props.platform === "mobile" ? "glass" : "solid");
  };

  const effectivePlatform = (): ResolvedPlatform => {
    if (props.platform === "mobile") return "mobile";
    if (props.platform === "desktop") return "desktop";
    return stagePlatform();
  };

  const effectiveMaterial = (): MaterialMode =>
    effectivePlatform() === "mobile" ? stageMaterial() : "solid";

  const showMobileFrame = () => effectivePlatform() === "mobile";
  const showMaterialToggle = () => Boolean(props.showMaterialControls) && showMobileFrame();
  const showOpticsToggle = () =>
    showMaterialToggle() && effectiveMaterial() === "glass" && outer.opticsSupported();

  return (
    <section
      id={`example-${props.id}`}
      data-example-id={props.id}
      data-example-platform={effectivePlatform()}
      class="flex min-w-0 flex-col gap-3 scroll-mt-18"
    >
      {/* Frameless Section Header */}
      <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div class="min-w-[min(100%,14rem)] flex-1">
          <Show
            when={props.headingLevel === "h1"}
            fallback={
              <h2 class="text-base font-semibold tracking-[-0.015em] text-st-foreground sm:text-[17px]">
                {props.title}
              </h2>
            }
          >
            <h1 class="text-2xl font-semibold tracking-[-0.02em] text-st-foreground sm:text-[26px]">
              {props.title}
            </h1>
          </Show>
          <Show when={props.subtitle}>
            <p
              class={
                props.headingLevel === "h1"
                  ? "mt-1 text-sm leading-relaxed text-st-muted"
                  : "mt-0.5 text-xs leading-relaxed text-st-subtle-foreground"
              }
            >
              {props.subtitle}
            </p>
          </Show>
        </div>

        <Show when={props.platform !== "desktop"}>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <Show
              when={props.platform === "both"}
              fallback={
                <PgBadge variant="subtle" size="sm">
                  {t("Mobile only · 390px", "仅移动端 · 390px")}
                </PgBadge>
              }
            >
              <SegmentedControl<ResolvedPlatform>
                aria-label={t("Component viewport", "组件预览端")}
                value={stagePlatform()}
                onValueChange={(next) => {
                  if (next) setStagePlatform(next);
                }}
              >
                <SegmentedControlItem
                  value="desktop"
                  aria-label={t("Desktop", "桌面")}
                  title={t("Desktop", "桌面")}
                  class="px-2"
                >
                  <MonitorIcon class="size-3.5" />
                </SegmentedControlItem>
                <SegmentedControlItem
                  value="mobile"
                  aria-label={t("Mobile", "移动")}
                  title={t("Mobile", "移动")}
                  class="px-2"
                >
                  <SmartphoneIcon class="size-3.5" />
                </SegmentedControlItem>
              </SegmentedControl>
            </Show>

            <Show when={showMaterialToggle()}>
              <SegmentedControl<MaterialMode>
                aria-label={t("Mobile material", "移动端材质")}
                value={stageMaterial()}
                onValueChange={(next) => {
                  if (next) setStageMaterialOverride(next);
                }}
              >
                <SegmentedControlItem value="solid">{t("Solid", "实色")}</SegmentedControlItem>
                <SegmentedControlItem value="glass">{t("Glass", "玻璃")}</SegmentedControlItem>
              </SegmentedControl>
            </Show>

            <Show when={showOpticsToggle()}>
              <Button
                size="xs"
                variant={stageOptics() ? "primary" : "secondary"}
                aria-pressed={stageOptics() ? "true" : "false"}
                onClick={() => setStageOptics((v) => !v)}
              >
                {t("Optics:", "光学")} {stageOptics() ? t("On", "开") : t("Off", "关")}
              </Button>
            </Show>
          </div>
        </Show>
      </div>

      {/* Preview Stage */}
      <div class="pg-stage @container/catalog rounded-2xl border border-st-separator p-4 sm:p-6">
        <Show
          when={showMobileFrame()}
          fallback={
            <StudiaProvider
              transparent
              platform="desktop"
              appearance={outer.theme()}
              material="solid"
              accent={outer.accent()}
              optics={stageOptics()}
              class="min-w-0"
            >
              {props.children}
            </StudiaProvider>
          }
        >
          <div class="pg-mobile-frame mx-auto w-full max-w-[390px] overflow-hidden rounded-[2rem] border border-st-border bg-st-background shadow-lg">
            <div class="flex items-center justify-between border-b border-st-separator px-4 py-2 text-[11px] font-medium text-st-subtle-foreground tabular-nums">
              <span>390px · Mobile</span>
              <Show when={props.showMaterialControls}>
                <span>
                  {effectiveMaterial() === "glass" ? t("Glass", "玻璃") : t("Solid", "实色")}
                </span>
              </Show>
            </div>
            <StudiaProvider
              transparent
              platform="mobile"
              appearance={outer.theme()}
              material={effectiveMaterial()}
              accent={outer.accent()}
              optics={stageOptics()}
              class="min-w-0 p-4"
            >
              {props.children}
            </StudiaProvider>
            <div class="flex justify-center pb-2.5 pt-1" aria-hidden="true">
              <span class="h-1 w-24 rounded-full bg-st-separator" />
            </div>
          </div>
        </Show>
      </div>
    </section>
  );
}
