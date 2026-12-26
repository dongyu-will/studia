import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "../Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { Toggle, ToggleGroup } from "../Toggle/Toggle";
import { HintTooltip } from "../Tooltip/Tooltip";

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
  triggerLabel?: string;
}

/**
 * Unrendered default baseline option so `resolveVisibleFilterSections` can compare group counts
 * without exposing a redundant "All" chip in filter popovers.
 */
export function filterBaselineOption(count: number, value = "all"): FilterOption {
  return { value, label: "", count };
}

interface FilterSectionBase {
  id: string;
  label: string;
  ariaLabel?: string;
  options: readonly FilterOption[];
}

export interface SingleFilterSection extends FilterSectionBase {
  multiple?: false;
  value: string;
  defaultValue: string;
  onChange: (next: string) => void;
  kind?: "filter" | "sort";
}

export interface MultiFilterSection extends FilterSectionBase {
  multiple: true;
  value: readonly string[];
  defaultValue?: string;
  onChange: (next: string[]) => void;
  kind?: "filter";
}

export type FilterSection = SingleFilterSection | MultiFilterSection;

function getBaselineValue(sec: FilterSection): string | undefined {
  if (!sec.multiple) return sec.defaultValue;
  if (sec.defaultValue !== undefined) return sec.defaultValue;
  return sec.options.find((opt) => opt.label === "")?.value;
}

function getMultiSelectedValues(sec: MultiFilterSection): string[] {
  const baseline = getBaselineValue(sec);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of sec.value) {
    if (val === baseline || seen.has(val)) continue;
    seen.add(val);
    out.push(val);
  }
  return out;
}

export function resolveVisibleFilterSections(sections: readonly FilterSection[]): FilterSection[] {
  const result: FilterSection[] = [];

  for (const sec of sections) {
    if (sec.kind === "sort") {
      if (sec.options.length > 1 || sec.value !== sec.defaultValue) {
        result.push(sec);
      }
      continue;
    }

    if (sec.multiple) {
      const baseline = getBaselineValue(sec);
      const selectedValues = getMultiSelectedValues(sec);
      const selectedSet = new Set(selectedValues);

      const visibleOptions = sec.options.filter(
        (opt) =>
          (baseline !== undefined && opt.value === baseline) ||
          selectedSet.has(opt.value) ||
          opt.count === undefined ||
          opt.count > 0,
      );

      if (selectedSet.size > 0) {
        result.push({ ...sec, options: visibleOptions });
        continue;
      }

      const nonDefault = visibleOptions.filter((opt) => opt.value !== baseline);
      if (nonDefault.length === 0) continue;

      if (nonDefault.length === 1) {
        const defaultOpt =
          baseline !== undefined ? visibleOptions.find((opt) => opt.value === baseline) : undefined;
        if (
          defaultOpt?.count !== undefined &&
          nonDefault[0].count !== undefined &&
          nonDefault[0].count >= defaultOpt.count
        ) {
          continue;
        }
      }

      result.push({ ...sec, options: visibleOptions });
      continue;
    }

    const visibleOptions = sec.options.filter(
      (opt) =>
        opt.value === sec.defaultValue ||
        opt.value === sec.value ||
        opt.count === undefined ||
        opt.count > 0,
    );

    if (sec.value !== sec.defaultValue) {
      result.push({ ...sec, options: visibleOptions });
      continue;
    }

    const nonDefault = visibleOptions.filter((opt) => opt.value !== sec.defaultValue);
    if (nonDefault.length === 0) continue;

    if (nonDefault.length === 1) {
      const defaultOpt = visibleOptions.find((opt) => opt.value === sec.defaultValue);
      if (
        defaultOpt?.count !== undefined &&
        nonDefault[0].count !== undefined &&
        nonDefault[0].count >= defaultOpt.count
      ) {
        continue;
      }
    }

    result.push({ ...sec, options: visibleOptions });
  }

  return result;
}

function FilterSvg(props: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
      <Show when={props.active}>
        <circle cx="19" cy="6" r="2" fill="currentColor" stroke="none" />
      </Show>
    </svg>
  );
}

function CloseSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface FilterPopoverProps {
  sections: readonly FilterSection[];
  leading?: JSX.Element;
  leadingActive?: boolean;
  /** @deprecated Idle triggers are icon-only by default; use `tooltipLabel` or `ariaLabel`. */
  triggerLabel?: string;
  tooltipLabel?: string;
  ariaLabel?: string;
  resetLabel?: string;
  size?: "sm" | "base";
  align?: "start" | "end";
  contentClass?: string;
  icon?: JSX.Element | ((active: boolean) => JSX.Element);
  clearIcon?: JSX.Element;
  onReset?: () => void;
}

export function FilterPopover(props: FilterPopoverProps) {
  const visibleSections = createMemo(() => resolveVisibleFilterSections(props.sections));

  const activeEntries = createMemo(() => {
    const entries: { section: FilterSection; option: FilterOption | undefined }[] = [];
    for (const sec of visibleSections()) {
      if (sec.multiple) {
        for (const val of getMultiSelectedValues(sec)) {
          const opt = sec.options.find((o) => o.value === val);
          entries.push({ section: sec, option: opt });
        }
        continue;
      }
      if (sec.value === sec.defaultValue) continue;
      const opt = sec.options.find((o) => o.value === sec.value);
      entries.push({ section: sec, option: opt });
    }
    return entries;
  });

  const activeCount = () => activeEntries().length;
  const hasActive = () => activeCount() > 0;
  const resetText = () => props.resetLabel ?? "Reset filters";
  const ariaText = () => props.ariaLabel ?? props.tooltipLabel ?? props.triggerLabel ?? "Filters";
  const tooltipText = () =>
    props.tooltipLabel ?? props.ariaLabel ?? props.triggerLabel ?? "Filters";

  const singleTriggerLabel = createMemo(() => {
    const list = activeEntries();
    if (list.length !== 1) return null;
    const { option, section } = list[0];
    return option?.triggerLabel ?? option?.label ?? section.label;
  });

  const hasTriggerText = () =>
    (activeCount() === 1 && Boolean(singleTriggerLabel())) || activeCount() > 1;

  const triggerAriaLabel = () => {
    if (activeCount() === 1 && singleTriggerLabel()) {
      return `${ariaText()}: ${singleTriggerLabel()}`;
    }
    if (activeCount() > 1) {
      return `${ariaText()} (${activeCount()})`;
    }
    return ariaText();
  };

  const [statusAnnouncement, setStatusAnnouncement] = createSignal("");

  createEffect(
    () => ({
      count: activeCount(),
      label: singleTriggerLabel(),
    }),
    (next, prev) => {
      if (prev === undefined) return;
      if (next.count === prev.count && next.label === prev.label) return;
      if (next.count === 0) {
        setStatusAnnouncement("Filters reset");
      } else if (next.count === 1 && next.label) {
        setStatusAnnouncement(`1 active filter: ${next.label}`);
      } else {
        setStatusAnnouncement(`${next.count} active filters`);
      }
    },
  );

  function handleReset() {
    if (activeCount() === 0) {
      setStatusAnnouncement("Filters reset");
    }
    if (props.onReset) {
      props.onReset();
      return;
    }
    for (const sec of visibleSections()) {
      if (sec.multiple) {
        if (getMultiSelectedValues(sec).length > 0) {
          sec.onChange([]);
        }
        continue;
      }
      if (sec.value !== sec.defaultValue) {
        sec.onChange(sec.defaultValue);
      }
    }
  }

  return (
    <Show when={visibleSections().length > 0 || Boolean(props.leading)}>
      {(_visible) => {
        const [open, setOpen] = createSignal(false);
        return (
          <div class="st-filter-popover">
            <Popover open={open()} onOpenChange={(next) => setOpen(next)}>
              <HintTooltip
                label={tooltipText()}
                side="bottom"
                disabled={open()}
                type={!hasTriggerText() && tooltipText() === ariaText() ? "label" : undefined}
                render={(tp) => (
                  <PopoverTrigger
                    {...tp}
                    aria-label={triggerAriaLabel()}
                    data-size={props.size ?? "base"}
                    data-active={hasActive() ? "true" : undefined}
                    data-icon-only={!hasTriggerText() ? "true" : undefined}
                    class="st-button-secondary st-focus-ring st-filter-popover-trigger"
                  >
                    <Show
                      when={props.icon !== undefined}
                      fallback={<FilterSvg active={hasActive()} />}
                    >
                      {typeof props.icon === "function" ? props.icon(hasActive()) : props.icon}
                    </Show>
                    <Show
                      when={activeCount() === 1 && singleTriggerLabel()}
                      fallback={
                        <Show when={activeCount() > 1}>
                          <span class="st-filter-popover-count">{activeCount()}</span>
                        </Show>
                      }
                    >
                      <span>{singleTriggerLabel()}</span>
                    </Show>
                  </PopoverTrigger>
                )}
              />
              <PopoverContent
                side="bottom"
                align={props.align ?? "end"}
                sideOffset={6}
                class={
                  props.contentClass
                    ? `st-filter-popover-content ${props.contentClass}`
                    : "st-filter-popover-content"
                }
              >
                <div class="st-filter-popover-body">
                  {props.leading}
                  <For each={visibleSections()} keyed={(sec) => sec.id}>
                    {(sec, idx) => {
                      const isSort = () => sec().kind === "sort";
                      const isMultiple = () => Boolean(sec().multiple);
                      const baselineValue = () => getBaselineValue(sec());
                      const chipOptions = () => {
                        const current = sec();
                        if (current.kind === "sort") return current.options;
                        const baseline = baselineValue();
                        return baseline === undefined
                          ? current.options
                          : current.options.filter((opt) => opt.value !== baseline);
                      };
                      const groupValue = () => {
                        const current = sec();
                        if (current.multiple) return getMultiSelectedValues(current);
                        if (current.kind === "sort") return [current.value];
                        return current.value === current.defaultValue ? [] : [current.value];
                      };
                      const needsSortDivider = () => {
                        const i = idx();
                        if (i <= 0 || !isSort()) return false;
                        return visibleSections()[i - 1]?.kind !== "sort";
                      };
                      return (
                        <div
                          data-divider={needsSortDivider() ? "true" : undefined}
                          class="st-filter-popover-section"
                        >
                          <span class="st-filter-popover-section-label">{sec().label}</span>
                          <ToggleGroup
                            aria-label={sec().ariaLabel ?? sec().label}
                            multiple={isMultiple()}
                            value={groupValue()}
                            deselectable={!isSort()}
                            onValueChange={(vals) => {
                              const current = sec();
                              if (current.multiple) {
                                current.onChange(vals);
                                return;
                              }
                              const next = vals[0];
                              if (next) {
                                current.onChange(next);
                              } else if (current.kind !== "sort") {
                                current.onChange(current.defaultValue);
                              }
                            }}
                            class="st-filter-popover-group"
                          >
                            <For each={chipOptions()} keyed={(opt) => opt.value}>
                              {(opt) => (
                                <Toggle value={opt().value} class="st-filter-popover-chip">
                                  <span>{opt().label}</span>
                                  <Show when={opt().count !== undefined}>
                                    <span class="st-filter-popover-count">{opt().count}</span>
                                  </Show>
                                </Toggle>
                              )}
                            </For>
                          </ToggleGroup>
                        </div>
                      );
                    }}
                  </For>

                  <Show when={hasActive() || Boolean(props.leadingActive && props.onReset)}>
                    <div class="st-filter-popover-footer">
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={handleReset}
                        class="text-st-subtle-foreground hover:text-st-foreground"
                      >
                        {resetText()}
                      </Button>
                    </div>
                  </Show>
                </div>
              </PopoverContent>
            </Popover>

            <Show when={hasActive()}>
              <HintTooltip
                label={resetText()}
                side="bottom"
                onPress={handleReset}
                render={(tp) => (
                  <Button
                    {...tp}
                    variant="ghost"
                    size="xs"
                    iconOnly
                    aria-label={resetText()}
                    class={[
                      "st-filter-popover-clear",
                      props.size === "sm"
                        ? "st-filter-popover-clear-sm"
                        : "st-filter-popover-clear-base",
                    ]}
                  >
                    <Show when={props.clearIcon !== undefined} fallback={<CloseSvg />}>
                      {props.clearIcon}
                    </Show>
                  </Button>
                )}
              />
            </Show>
            <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
              {statusAnnouncement()}
            </span>
          </div>
        );
      }}
    </Show>
  );
}
