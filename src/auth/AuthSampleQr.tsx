import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";

// Deliberately decorative. It contains no login URL, scene or poll token.
function sampleModules(): string {
  let data = "";
  let seed = 127;
  for (let y = 0; y < 33; y += 1) {
    for (let x = 0; x < 33; x += 1) {
      if ((x < 8 && y < 8) || (x >= 25 && y < 8) || (x < 8 && y >= 25)) continue;
      if (x > 11 && x < 21 && y > 11 && y < 21) continue;
      seed = (seed * 16807) % 2147483647;
      if (seed % 2) data += `M${x} ${y}h1v1h-1Z`;
    }
  }
  return data;
}

const SAMPLE_PATH = sampleModules();

export interface AuthSampleQrProps {
  badge?: JSX.Element;
  ariaLabel?: string;
  class?: string;
}

export function AuthSampleQr(props: AuthSampleQrProps) {
  return (
    <div
      class={["st-auth-qr relative grid place-items-center", props.class]}
      role="img"
      aria-label={props.ariaLabel ?? "微信登录二维码示意图，不可扫码"}
    >
      <svg viewBox="0 0 33 33" fill="currentColor" aria-hidden="true">
        <path d={SAMPLE_PATH} shape-rendering="crispEdges" />
        <For each={["0 0", "26 0", "0 26"]}>
          {(offset) => (
            <g transform={`translate(${offset})`}>
              <rect x=".5" y=".5" width="6" height="6" rx="1.3" fill="none" stroke="currentColor" />
              <rect x="2" y="2" width="3" height="3" rx=".65" />
            </g>
          )}
        </For>
      </svg>
      <Show when={props.badge}>
        <span class="st-app-icon absolute grid size-8 place-items-center rounded-lg text-st-on-accent">
          {props.badge}
        </span>
      </Show>
    </div>
  );
}
