import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import {
  Button,
  HighlightedText,
  Input,
  liquidGlass,
  SegmentedControl,
  SegmentedControlItem,
  SegmentedOptions,
  StudiaProvider,
  Switch,
  useStudia,
} from "studia-ui";
import type { CatalogSelection, ExampleId } from "./CatalogDirectory";
import { t } from "./language";

function SparkIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function ComponentCatalog(props: { selection: CatalogSelection }) {
  const studia = useStudia();
  const [saves, setSaves] = createSignal(0);
  const [scope, setScope] = createSignal("all");
  const counts = {
    day: { all: 5, due: 0, saved: 1 },
    week: { all: 24, due: 6, saved: 3 },
    month: { all: 90, due: 18, saved: 9 },
  };
  const [period, setPeriod] = createSignal<keyof typeof counts>("week");
  const [query, setQuery] = createSignal<string>();
  const searchTerm = () => query() ?? t("integr", "积分");
  const [current, setCurrent] = createSignal(0);
  const topics = () => [
    t("Integration by parts", "分部积分法"),
    t("Definite integrals", "定积分的计算"),
    t("Substitution", "换元积分法"),
  ];
  const [desktopGlass, setDesktopGlass] = createSignal(true);

  function FloatingToolbar() {
    const toolbar = useStudia();
    const toolbarRef = liquidGlass({
      get radius() {
        return toolbar.platform() === "mobile" ? 9999 : 16;
      },
      bezelWidth: 16,
      strength: 1.05,
      blur: 1.6,
      dispersion: 0.08,
    });

    return (
      <div
        ref={toolbarRef}
        data-testid="floating-chrome-sample"
        class="st-glass relative flex items-center gap-2 rounded-[var(--st-floating-radius)] px-3 py-2"
      >
        <Button
          variant="glass"
          size="sm"
          disabled={current() === 0}
          onClick={() => setCurrent((v) => v - 1)}
        >
          {t("Previous", "上一条")}
        </Button>
        <span class="text-xs tabular-nums">
          {current() + 1} / {topics().length}
        </span>
        <Button
          variant="primary"
          size="sm"
          disabled={current() === topics().length - 1}
          onClick={() => setCurrent((v) => v + 1)}
        >
          {t("Next", "下一条")}
        </Button>
      </div>
    );
  }

  function Example(card: { id: ExampleId; pair?: boolean; children: JSX.Element }) {
    const example = () => props.selection.category.examples.find((item) => item.id === card.id);
    return (
      <section
        hidden={!example() || (!!props.selection.example && props.selection.example.id !== card.id)}
        class={["st-surface flex flex-col gap-4 p-4", card.pair && "catalog-pair"]}
      >
        <Show when={!props.selection.example && props.selection.category.examples.length > 1}>
          <h3 class="text-sm font-semibold text-st-foreground">{example()?.label()}</h3>
        </Show>
        {card.children}
      </section>
    );
  }

  const save = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setSaves((count) => count + 1);
        resolve();
      }, 600);
    });

  return (
    <div
      data-filtered={props.selection.example ? "" : undefined}
      class={[
        "catalog-grid @container/catalog grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-4",
        studia.platform() === "mobile" && "mx-auto max-w-md",
      ]}
    >
      <Example id="buttons">
        <div class="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" leadingIcon={<SparkIcon />} onClick={save}>
            {t("Save changes", "保存更改")}
          </Button>
          <Button variant="secondary" onClick={save}>
            {t("Save draft", "保存草稿")}
          </Button>
          <Button
            variant="tinted"
            size="sm"
            iconOnly
            aria-label={t("Quick save", "快速保存")}
            onClick={save}
          >
            <SparkIcon />
          </Button>
          <Button variant="destructive" disabled={!saves()} onClick={() => setSaves(0)}>
            {t("Reset", "重置")}
          </Button>
          <span role="status" class="text-xs text-st-muted tabular-nums">
            <Show when={saves() > 0}>
              {t("Saved", "已保存")} {saves()}
            </Show>
          </span>
        </div>
      </Example>

      <Example id="segments" pair>
        <SegmentedControl<keyof typeof counts>
          class="self-start"
          aria-label={t("Period", "时间范围")}
          value={period()}
          onValueChange={(value) => {
            if (value) setPeriod(value);
          }}
        >
          <SegmentedControlItem value="day">{t("Today", "今天")}</SegmentedControlItem>
          <SegmentedControlItem value="week">{t("Week", "本周")}</SegmentedControlItem>
          <SegmentedControlItem value="month">{t("Month", "本月")}</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedOptions
          aria-label={t("Practice status", "练习状态")}
          value={scope()}
          onValueChange={setScope}
          options={[
            {
              value: "all",
              label: t("All", "全部"),
              count: counts[period()].all,
            },
            {
              value: "due",
              label: t("Due", "待复习"),
              count: counts[period()].due,
            },
            {
              value: "saved",
              label: t("Saved", "收藏"),
              count: counts[period()].saved,
            },
          ]}
        />
      </Example>

      <Example id="highlight" pair>
        <Input
          type="search"
          inputClass="catalog-search"
          aria-label={t("Search topics", "搜索知识点")}
          leading={<SearchIcon />}
          clearable
          clearLabel={t("Clear search", "清空搜索")}
          placeholder={t("Search topics", "搜索知识点")}
          value={searchTerm()}
          onValueChange={(value) => setQuery(value)}
        />
        <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <For each={topics()}>
            {(topic) => (
              <span>
                <HighlightedText text={topic} query={searchTerm()} />
              </span>
            )}
          </For>
        </div>
      </Example>

      <Example id="glass">
        <Show when={studia.platform() === "desktop"}>
          <Switch
            class="self-end"
            checked={desktopGlass()}
            onCheckedChange={(checked) => setDesktopGlass(checked)}
          >
            <span class="text-xs">{t("Glass toolbar", "工具栏玻璃效果")}</span>
          </Switch>
        </Show>
        <div class="relative flex flex-col items-center gap-5 overflow-hidden rounded-[var(--st-field-radius)] bg-st-accent-bg p-4">
          <div
            aria-hidden="true"
            class="absolute -bottom-16 right-1/2 size-32 rounded-full bg-st-accent opacity-30"
          />
          <div class="text-sm font-medium" aria-live="polite">
            {topics()[current()]}
          </div>
          <Show when={studia.platform() === "desktop"} fallback={<FloatingToolbar />}>
            <StudiaProvider
              transparent
              platform="desktop"
              appearance={studia.theme()}
              accent={studia.accent()}
              material={desktopGlass() ? "glass" : "solid"}
            >
              <FloatingToolbar />
            </StudiaProvider>
          </Show>
        </div>
      </Example>
    </div>
  );
}
