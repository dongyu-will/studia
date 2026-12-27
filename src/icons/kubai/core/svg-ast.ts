// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Lightweight parser turning well-formed SVG icon markup fragments into typed AST nodes
// so SolidJS 2 can render native SVG elements without innerHTML.

import type { KubaiSvgChild, KubaiSvgElementNode } from "./types";

interface MutableElementNode {
  tag: string;
  attrs: Record<string, string>;
  children: (MutableElementNode | string)[];
}

const ATTR_RE = /([:\w-]+)\s*=\s*"([^"]*)"/g;

const unesc = (s: string): string =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function freezeNode(node: MutableElementNode | string): KubaiSvgChild {
  if (typeof node === "string") return node;
  return {
    kind: "element",
    tag: node.tag,
    attrs: node.attrs,
    children: node.children.map(freezeNode),
  } satisfies KubaiSvgElementNode;
}

/** Parses well-formed SVG markup fragments into typed element/text nodes. */
export function parseSvgFragment(src: string): KubaiSvgChild[] {
  const root: MutableElementNode = { tag: "#root", attrs: {}, children: [] };
  const stack: MutableElementNode[] = [root];
  const tokenRe = /<(\/?)([\w:-]+)((?:\s+[:\w-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(src)) !== null) {
    const top = stack[stack.length - 1];
    if (match[5] !== undefined) {
      const text = match[5];
      if (text.trim()) top.children.push(unesc(text.trim()));
      continue;
    }
    if (match[1]) {
      if (stack.length < 2 || top.tag !== match[2]) {
        throw new Error(`Unbalanced </${match[2]}> in icon markup`);
      }
      stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const attr of match[3].matchAll(ATTR_RE)) {
      attrs[attr[1]] = unesc(attr[2]);
    }
    const node: MutableElementNode = { tag: match[2], attrs, children: [] };
    top.children.push(node);
    if (!match[4]) stack.push(node);
  }

  if (stack.length !== 1) {
    throw new Error(`Unclosed <${stack[stack.length - 1].tag}> in icon markup`);
  }

  return root.children.map(freezeNode);
}
