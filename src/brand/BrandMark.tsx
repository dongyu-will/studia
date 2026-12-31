import type { JSX } from "@solidjs/web";

export interface BrandMarkProps {
  class?: JSX.SVGAttributes<SVGSVGElement>["class"];
}

export function BrandMark(props: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      class={props.class ?? "size-5 shrink-0"}
      aria-hidden="true"
    >
      <path d="M15.2 11.6C20.2 15 26 18 28.7 22.8c1.8 3.2 1.3 6.7.3 10.8L25.3 47.2c-.4 1.5-1.8 1.7-2.4.2-2.5-6.2-7.9-9.6-14.7-8.6-1.7.2-2.4-1.5-1.1-2.6 6.3-4.8 8.1-11.8 6.2-22.8-.3-1.5.8-2.5 1.9-1.8Z" />
      <path
        opacity="0.72"
        d="M8.6 42.6c6.2-.6 11.8 3.2 14.5 10 .5 1.4-.8 2.5-1.9 1.4-4.3-4.3-9.3-6.2-13.6-9.2-1.1-.8-.4-2.1 1-2.2Z"
      />
      <path d="M55.4 9.6c1.3-.5 2.5.7 2.1 2.1-2.7 10.7-4.3 26.1-2.5 39.6.2 1.4-1.1 2.4-2.4 1.8-8.8-3.9-16.1-3.5-23.7 1.8-1.2.8-2.6-.3-2.2-1.7l5.2-19.2c1.8-6.4 4.4-12.2 9.3-16.9 4-3.8 8.9-6 14.2-7.5Z" />
    </svg>
  );
}
