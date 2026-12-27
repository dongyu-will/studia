// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors

export type KubaiVariant = "color" | "soft";
export type KubaiLineVariant = "outline" | "line-duo" | "fill" | "solid-tint";
export type KubaiTrigger = "hover" | "parent" | "auto" | "none";

export interface KubaiLineCut {
  readonly d: string;
  readonly w: number;
}

export type KubaiLineClipRule =
  | readonly [key: string, kind: "strip" | "in" | "out", d?: string]
  | readonly [key: string, kind: string, d: string];

export interface KubaiLineLayer {
  readonly d: string;
  readonly k: "line" | "shell" | "solid" | string;
  readonly key: string;
  readonly part?: string;
  readonly tint?: boolean;
  readonly lit?: boolean;
  readonly ghost?: boolean;
  readonly gap?: boolean;
  readonly occ?: boolean;
  readonly cutD?: string;
  readonly cut?: KubaiLineCut;
  readonly cap?: "butt" | "round" | "square";
  readonly sc?: number;
  readonly tf?: string;
  readonly on?: string;
  readonly vc?: number | string;
  readonly clip?: readonly KubaiLineClipRule[];
}

export interface KubaiLineExtraShape {
  readonly key: string;
  readonly d: string;
  readonly k?: string;
  readonly tf?: string;
}

export interface KubaiLineSnapshot {
  readonly o: readonly KubaiLineLayer[];
  readonly f: readonly KubaiLineLayer[];
  readonly x?: readonly KubaiLineExtraShape[];
  readonly a?: readonly KubaiLineExtraShape[];
}

export interface KubaiLineEffect {
  readonly t: string;
  readonly on?: "all" | readonly (string | readonly string[])[];
  readonly by?: boolean;
  readonly o?: readonly [number, number];
  readonly oBadge?: boolean;
  readonly amp?: number;
  readonly dir?: "up" | "down";
  readonly stagger?: number;
  readonly delay?: number;
  readonly hz?: number;
  readonly z?: number;
  readonly deg?: number;
  readonly dip?: number;
  readonly turns?: number;
  readonly R?: number;
  readonly step?: number;
  readonly mode?: "iterative" | "cumulative";
  readonly ms?: number;
  readonly hold?: number;
  readonly axis?: "x" | "y";
  readonly x0?: number;
  readonly x1?: number;
  readonly y0?: number;
  readonly y1?: number;
  readonly ghost?: boolean;
  readonly x?: number | readonly number[];
  readonly y?: number | readonly number[];
  readonly r?: number | readonly number[];
  readonly s?: number | readonly number[];
  readonly sx?: number | readonly number[];
  readonly sy?: number | readonly number[];
  readonly gx?: number | readonly number[] | null;
  readonly gy?: number | readonly number[] | null;
  readonly a?: number | readonly number[] | null;
  readonly at?: readonly number[];
  readonly edge?: readonly [number, number];
  readonly fill?: Partial<Omit<KubaiLineEffect, "fill">>;
}

export interface KubaiLineDef {
  readonly name?: string;
  readonly w: Readonly<Record<string, KubaiLineSnapshot>>;
  readonly fx?: KubaiLineEffect | readonly KubaiLineEffect[];
  readonly enter?: unknown;
  readonly p?: readonly string[];
  readonly t?: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly tone?: string;
}

export interface KubaiDuoCutShape {
  readonly d: string;
  readonly sw?: number;
}

export interface KubaiDuoLayer {
  readonly n?: number | string;
  readonly d: string;
  readonly tone?: string;
  readonly sw?: number;
  readonly gap?: number;
  readonly part?: string;
  readonly clip?: string;
  readonly cut?: readonly KubaiDuoCutShape[];
}

export interface KubaiDuoPoseValues {
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  a?: number;
  w?: number;
}

export interface KubaiDuoMove {
  readonly o?: readonly [number, number];
  readonly rest?: KubaiDuoPoseValues;
  readonly x?: number | readonly number[];
  readonly y?: number | readonly number[];
  readonly r?: number | readonly number[];
  readonly s?: number | readonly number[];
  readonly sx?: number | readonly number[];
  readonly sy?: number | readonly number[];
  readonly a?: number | readonly number[];
  readonly w?: number | readonly number[];
}

export interface KubaiDuoDef {
  readonly key?: string;
  readonly layers: readonly KubaiDuoLayer[];
  readonly moves?: Readonly<Record<string, KubaiDuoMove>>;
}

export interface KubaiIconData {
  readonly name: string;
  readonly markup: string;
  readonly target?: (hover: boolean, state: Record<string, unknown>) => Record<string, unknown>;
  readonly draw?: (
    params: Record<string, unknown>,
    elements: Record<string, Element>,
    instance: Record<string, unknown>,
  ) => void;
  readonly style?: "duotone" | "line";
  readonly line?: KubaiLineDef;
  readonly viewBox?: string;
  readonly moves?: Readonly<Record<string, KubaiDuoMove>>;
  readonly ms?: number;
  readonly tap: boolean;
  readonly tone?: string;
}

export interface KubaiSvgOptions {
  readonly size?: number | string;
  readonly color?: string;
  readonly variant?: KubaiVariant | KubaiLineVariant;
  readonly strokeWidth?: number;
  readonly badgeColor?: string;
  readonly title?: string;
  readonly className?: string;
  readonly id?: string;
  readonly attrs?: Readonly<Record<string, string | number>>;
}

export interface KubaiController {
  hover(on: boolean, instant?: boolean): void;
  play(): void;
  state(next: Record<string, unknown>, instant?: boolean): void;
  readonly hovered: boolean;
  readonly active: boolean;
  readonly svg: Element;
  destroy(): void;
}

export interface KubaiSvgElementNode {
  readonly kind: "element";
  readonly tag: string;
  readonly attrs: Readonly<Record<string, string>>;
  readonly children: readonly KubaiSvgChild[];
}

export type KubaiSvgChild = KubaiSvgElementNode | string;
