import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { forwardComposedRef } from "../internal/compose";
import {
  createLoupeTrack,
  liquidGlass,
  type LiquidGlassDirectiveOptions as StudiaGlassOptions,
} from "../optics";
import { useStudia } from "../provider";

export type MobileGlassOptions = Omit<StudiaGlassOptions, "enabled" | "saturation" | "specular">;

/**
 * Shared mobile Liquid Glass directive wired to `StudiaProvider`.
 * Writes the pooled SVG refraction filter to `--st-glass-backdrop` so only
 * `.st-mobile-glass::before` refracts while foreground labels stay crisp.
 */
export function mobileLiquidGlass(
  options: MobileGlassOptions = {},
  defaults: MobileGlassOptions = {},
) {
  const studia = useStudia();
  return liquidGlass(() => {
    const theme = options.theme ?? studia.theme();
    return {
      radius: options.radius,
      bezelWidth: options.bezelWidth ?? defaults.bezelWidth ?? 18,
      strength: options.strength ?? 1.06,
      blur: options.blur ?? 4.5,
      dispersion: options.dispersion ?? 0.09,
      ior: options.ior,
      thickness: options.thickness,
      theme,
      saturation: 1.22,
      specular: theme === "dark" ? 0.28 : 0.86,
      interactive: options.interactive ?? defaults.interactive,
    };
  }, "--st-glass-backdrop");
}

export interface MobileGlassSurfaceProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "style">, MobileGlassOptions {
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  style?: JSX.CSSProperties;
}

/** Floating mobile glass surface with optional pointer-interactive specular sheen. */
export function MobileGlassSurface(props: MobileGlassSurfaceProps) {
  const rest = omit(
    props,
    "radius",
    "bezelWidth",
    "strength",
    "blur",
    "ior",
    "thickness",
    "dispersion",
    "theme",
    "interactive",
    "class",
    "style",
    "ref",
    "children",
  );

  const glassRef = mobileLiquidGlass(props);

  return (
    <div
      {...rest}
      ref={forwardComposedRef(() => props.ref as JSX.Ref<HTMLDivElement> | undefined, glassRef)}
      style={props.style}
      class={[
        "st-mobile-glass",
        props.interactive ? "st-mobile-glass-interactive" : "",
        props.class,
      ]}
    >
      {props.children}
    </div>
  );
}

export interface MobileTabItem<T extends string> {
  id: T;
  label: string;
  href: string;
  ariaLabel?: string;
  badgeCount?: number;
  ariaDescription?: string;
  renderIcon: (active: boolean) => JSX.Element;
}

export interface MobileTabBarProps<T extends string> extends Omit<
  MobileGlassOptions,
  "interactive"
> {
  items: readonly MobileTabItem<T>[];
  activeId: T | null;
  ariaLabel: string;
  onSelect?: (item: MobileTabItem<T>) => void;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Bottom floating mobile tab bar with spring-driven liquid glass sliding loupe indicator. */
export function MobileTabBar<T extends string>(props: MobileTabBarProps<T>) {
  const glassRef = mobileLiquidGlass(props, { bezelWidth: 20 });

  const activeIndex = createMemo(() => {
    if (props.activeId === null) return -1;
    return props.items.findIndex((item) => item.id === props.activeId);
  });

  const loupe = createLoupeTrack({
    count: () => props.items.length,
    activeIndex,
    paddingPx: 6,
    dragThresholdPx: 8,
    spring: { stiffness: 380, damping: 28 },
    onCommit: (idx) => {
      const targetItem = props.items[idx];
      if (targetItem) {
        props.onSelect?.(targetItem);
      }
    },
  });

  function attachRefs(el: HTMLElement) {
    loupe.trackRef(el);
    glassRef(el);
  }

  return (
    <nav
      ref={attachRefs}
      aria-label={props.ariaLabel}
      onPointerDown={loupe.onPointerDown}
      class={[
        "st-mobile-glass st-mobile-tabbar pointer-events-auto relative flex h-full min-w-0 flex-1 touch-pan-y select-none items-center rounded-full p-1.5",
        props.class,
      ]}
    >
      <div
        ref={loupe.loupeRef}
        aria-hidden="true"
        data-lg-loupe=""
        data-lg-pressed={loupe.pressed() ? "true" : undefined}
        data-lg-dragging={loupe.dragging() ? "true" : undefined}
        class="st-loupe top-1.5 bottom-1.5"
        style={{ opacity: loupe.visible() ? "1" : "0" }}
      />

      <For each={props.items}>
        {(item, idx) => {
          const isActive = () => props.activeId === item.id;
          const isVisuallyActive = () => loupe.visualActiveIndex() === idx();
          return (
            <a
              href={item.href}
              aria-label={item.ariaLabel ?? item.label}
              aria-description={item.ariaDescription}
              aria-current={isActive() ? "page" : undefined}
              draggable="false"
              style={{
                color: isVisuallyActive()
                  ? "var(--glass-selected-ink, var(--st-accent-text))"
                  : undefined,
              }}
              class={[
                "st-focus-ring relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full no-underline! *:pointer-events-none motion-safe:transition-colors",
                isVisuallyActive() ? "font-semibold" : "font-medium text-st-foreground",
              ]}
            >
              {item.renderIcon(isVisuallyActive())}
              <span class="text-xs leading-none">{item.label}</span>
              <Show when={item.badgeCount && item.badgeCount > 0}>
                <span
                  class="absolute top-0.5 left-[calc(50%+8px)] flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-st-system-red px-1 text-xs leading-none font-semibold text-st-on-accent tabular-nums"
                  aria-hidden="true"
                >
                  {(item.badgeCount ?? 0) > 99 ? "99+" : item.badgeCount}
                </span>
              </Show>
            </a>
          );
        }}
      </For>
    </nav>
  );
}
