// Forked from kubai-icons/packages/solid (MIT) and upgraded for SolidJS 2.0.
// Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Renders parsed SVG AST declaratively (zero innerHTML) for strict Solid 2 compliance.

import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createUniqueId, For, Match, omit, Show, Switch } from "solid-js";
import type { StudiaIconSize } from "../types";
import { VARIANTS } from "./core/color";
import { badgeStyle, PLACEHOLDER, VIEWBOX } from "./core/icon";
import { lineIconMarkup } from "./core/line";
import { animate, bindTrigger, triggerHost } from "./core/runtime";
import { parseSvgFragment } from "./core/svg-ast";
import type {
  KubaiController,
  KubaiIconData,
  KubaiLineVariant,
  KubaiSvgChild,
  KubaiSvgElementNode,
  KubaiTrigger,
  KubaiVariant,
} from "./core/types";

const SIZE_MAP: Record<Exclude<StudiaIconSize, number>, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
};

function resolveSizePx(size: StudiaIconSize | undefined): number {
  if (size === undefined) return 24;
  return typeof size === "number" ? size : SIZE_MAP[size];
}

function asSvgAttrs<T extends Element>(
  attrs: Readonly<Record<string, string>>,
): JSX.SVGAttributes<T> {
  return attrs as unknown as JSX.SVGAttributes<T>;
}

function KubaiSvgNode(props: { node: KubaiSvgChild }): JSX.Element {
  const isText = () => typeof props.node === "string";
  const el = () => props.node as KubaiSvgElementNode;

  return (
    <Show when={!isText()} fallback={props.node as string}>
      <Switch fallback={null}>
        <Match when={el().tag === "g"}>
          <g {...asSvgAttrs<SVGGElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </g>
        </Match>
        <Match when={el().tag === "path"}>
          <path {...asSvgAttrs<SVGPathElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "defs"}>
          <defs {...asSvgAttrs<SVGDefsElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </defs>
        </Match>
        <Match when={el().tag === "mask"}>
          <mask {...asSvgAttrs<SVGMaskElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </mask>
        </Match>
        <Match when={el().tag === "clipPath"}>
          <clipPath {...asSvgAttrs<SVGClipPathElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </clipPath>
        </Match>
        <Match when={el().tag === "rect"}>
          <rect {...asSvgAttrs<SVGRectElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "circle"}>
          <circle {...asSvgAttrs<SVGCircleElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "ellipse"}>
          <ellipse {...asSvgAttrs<SVGEllipseElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "line"}>
          <line {...asSvgAttrs<SVGLineElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "polyline"}>
          <polyline {...asSvgAttrs<SVGPolylineElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "polygon"}>
          <polygon {...asSvgAttrs<SVGPolygonElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "linearGradient"}>
          <linearGradient {...asSvgAttrs<SVGLinearGradientElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </linearGradient>
        </Match>
        <Match when={el().tag === "radialGradient"}>
          <radialGradient {...asSvgAttrs<SVGRadialGradientElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </radialGradient>
        </Match>
        <Match when={el().tag === "stop"}>
          <stop {...asSvgAttrs<SVGStopElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "filter"}>
          <filter {...asSvgAttrs<SVGFilterElement>(el().attrs)}>
            <KubaiSvgNodes nodes={el().children} />
          </filter>
        </Match>
        <Match when={el().tag === "feDropShadow"}>
          <feDropShadow {...asSvgAttrs<SVGFEDropShadowElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feFlood"}>
          <feFlood {...asSvgAttrs<SVGFEFloodElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feColorMatrix"}>
          <feColorMatrix {...asSvgAttrs<SVGFEColorMatrixElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feOffset"}>
          <feOffset {...asSvgAttrs<SVGFEOffsetElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feGaussianBlur"}>
          <feGaussianBlur {...asSvgAttrs<SVGFEGaussianBlurElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feComposite"}>
          <feComposite {...asSvgAttrs<SVGFECompositeElement>(el().attrs)} />
        </Match>
        <Match when={el().tag === "feBlend"}>
          <feBlend {...asSvgAttrs<SVGFEBlendElement>(el().attrs)} />
        </Match>
      </Switch>
    </Show>
  );
}

function KubaiSvgNodes(props: { nodes: readonly KubaiSvgChild[] }): JSX.Element {
  return <For each={props.nodes}>{(child) => <KubaiSvgNode node={child} />}</For>;
}

export interface KubaiIconProps extends Omit<
  JSX.SVGAttributes<SVGSVGElement>,
  "children" | "style" | "class"
> {
  icon: KubaiIconData;
  size?: StudiaIconSize;
  color?: string;
  variant?: KubaiVariant | KubaiLineVariant;
  badgeColor?: string;
  strokeWidth?: number;
  trigger?: KubaiTrigger;
  hover?: boolean;
  active?: boolean;
  defaultActive?: boolean;
  onActiveChange?: (next: boolean) => void;
  /** Incrementing number or boolean toggle that replays the icon's spring motion once. */
  playTrigger?: number | boolean;
  /** Set false to disable motion listeners and triggers. */
  animated?: boolean;
  /** Accessible name (also accepts aria-label / aria-labelledby). */
  title?: string;
  /** Alias for title matching StudiaIconProps. */
  label?: string;
  class?: JSX.SVGAttributes<SVGSVGElement>["class"];
  style?: JSX.CSSProperties;
}

const OWNED_KEYS = [
  "icon",
  "size",
  "color",
  "variant",
  "badgeColor",
  "strokeWidth",
  "trigger",
  "hover",
  "active",
  "defaultActive",
  "onActiveChange",
  "playTrigger",
  "animated",
  "title",
  "label",
  "class",
  "style",
  "ref",
] as const;

/** SolidJS 2.0 component rendering Kubai layered, duotone, or line icons declaratively. */
export function KubaiIcon(props: KubaiIconProps): JSX.Element {
  const restAttrs = omit(props, ...OWNED_KEYS);
  const id = `k${createUniqueId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  let svgEl: SVGSVGElement | undefined;
  let controller: KubaiController | undefined;
  let initializedPlay = false;
  let prevPlayTrigger: number | boolean | undefined;

  const sizePx = createMemo(() => resolveSizePx(props.size));
  const accessibleTitle = createMemo(() => props.title ?? props.label);
  const labelled = createMemo(() =>
    Boolean(accessibleTitle() || props["aria-label"] || props["aria-labelledby"]),
  );

  const markup = createMemo(() => {
    const ic = props.icon;
    const raw =
      ic.style === "line"
        ? lineIconMarkup(ic, { strokeWidth: props.strokeWidth, variant: props.variant })
        : ic.markup;
    return raw.replace(PLACEHOLDER, id);
  });

  const nodes = createMemo(() => parseSvgFragment(markup()));

  const mergedStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const ic = props.icon;
    const layeredVars =
      !ic.style && (props.variant === "color" || props.variant === "soft")
        ? VARIANTS[props.variant]
        : undefined;
    const ink: Record<string, string> = {
      ...layeredVars,
      ...(props.color ? { color: props.color } : {}),
      ...badgeStyle(ic, props.badgeColor),
    };
    const hasInk = Object.keys(ink).length > 0;
    if (!hasInk && !props.style) return undefined;
    return { ...ink, ...props.style } as JSX.CSSProperties;
  });

  createEffect(
    () => ({
      icon: props.icon,
      nodes: nodes(),
      variant: props.variant,
      trigger: props.trigger ?? "hover",
      animated: props.animated !== false,
    }),
    ({ icon, variant, trigger, animated }) => {
      if (!svgEl || !animated) return;
      const active = props.active ?? props.defaultActive;
      const ctl = animate(svgEl, icon, {
        state: active ? { active: true } : {},
        variant,
      });
      controller = ctl;
      if (props.hover !== undefined) ctl.hover(props.hover, true);
      const host = triggerHost(svgEl, icon, trigger);
      const unbind = host
        ? bindTrigger(host, ctl, icon, (next) => {
            if (props.active === undefined) ctl.state({ active: next });
            props.onActiveChange?.(next);
          })
        : undefined;

      return () => {
        unbind?.();
        ctl.destroy();
        if (controller === ctl) controller = undefined;
      };
    },
  );

  createEffect(
    () => props.hover,
    (hover) => {
      if (hover !== undefined) controller?.hover(hover);
    },
  );

  createEffect(
    () => props.active,
    (active) => {
      if (active !== undefined && controller && controller.active !== active) {
        controller.state({ active });
      }
    },
  );

  createEffect(
    () => ({ trigger: props.playTrigger, animated: props.animated !== false }),
    ({ trigger, animated }) => {
      if (!initializedPlay) {
        initializedPlay = true;
        prevPlayTrigger = trigger;
        return;
      }
      const fired =
        trigger !== prevPlayTrigger &&
        (typeof trigger === "number" ? trigger > 0 : Boolean(trigger));
      prevPlayTrigger = trigger;
      if (fired && animated) controller?.play();
    },
  );

  return (
    <svg
      {...restAttrs}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={props.icon.viewBox ?? VIEWBOX}
      width={sizePx()}
      height={sizePx()}
      fill="none"
      overflow="visible"
      role={labelled() ? "img" : undefined}
      aria-hidden={labelled() ? undefined : "true"}
      data-kubai-icon={props.icon.name}
      data-kubai-style={props.icon.style ?? "layered"}
      ref={(el) => {
        svgEl = el;
        if (typeof props.ref === "function") props.ref(el);
      }}
      class={[
        "st-kubai-icon",
        props.icon.style === "duotone"
          ? "kubai-duotone"
          : props.icon.style === "line"
            ? "kubai-line"
            : undefined,
        `kubai-icon-${props.icon.name}`,
        props.class,
      ]}
      style={mergedStyle()}
    >
      <Show when={accessibleTitle()}>{(t) => <title>{t()}</title>}</Show>
      <KubaiSvgNodes nodes={nodes()} />
    </svg>
  );
}

/** Creates a named SolidJS 2 component bound to a single KubaiIconData definition. */
export function createKubaiIcon(name: string, iconData: KubaiIconData) {
  const Component = (props: Omit<KubaiIconProps, "icon">) => (
    <KubaiIcon {...props} icon={iconData} />
  );
  return Object.defineProperty(Component, "name", { value: name });
}
