import type { JSX } from "@solidjs/web";

interface ChatIconProps {
  class?: JSX.SVGAttributes<SVGSVGElement>["class"];
}

function strokeProps(cls: ChatIconProps["class"], fallback: string) {
  return {
    "aria-hidden": "true" as const,
    class: cls ?? fallback,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round" as const,
    "stroke-linejoin": "round" as const,
  };
}

export function ChatArrowUpIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </svg>
  );
}

export function ChatArrowDownIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-4 shrink-0")}>
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </svg>
  );
}

export function ChatStopIcon(props: ChatIconProps) {
  return (
    <svg
      aria-hidden="true"
      class={props.class ?? "size-3 shrink-0"}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}

export function ChatCloseIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ChatEditIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function ChatUndoIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M3 7v6h6" />
      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
    </svg>
  );
}

export function ChatRefreshIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

export function ChatChevronDownIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ChatChevronRightIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function ChatCheckCircleIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.3 2.3 4.7-4.7" />
    </svg>
  );
}

export function ChatWarningCircleIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

export function ChatBrainIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M9.5 3a3.5 3.5 0 0 0-3.4 2.7A3 3 0 0 0 4 8.6a3 3 0 0 0 .8 2A3.5 3.5 0 0 0 5 16a3 3 0 0 0 2.6 3.5A3 3 0 0 0 12 20V5.5A2.5 2.5 0 0 0 9.5 3Z" />
      <path d="M14.5 3a3.5 3.5 0 0 1 3.4 2.7A3 3 0 0 1 20 8.6a3 3 0 0 1-.8 2A3.5 3.5 0 0 1 19 16a3 3 0 0 1-2.6 3.5A3 3 0 0 1 12 20V5.5A2.5 2.5 0 0 1 14.5 3Z" />
    </svg>
  );
}

export function ChatSearchIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function ChatPinIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m12 17 0 5" />
      <path d="M5 17h14v-1.8a2 2 0 0 0-1.1-1.8l-1.9-.9V6a2 2 0 0 1 1-1.7L18 3H6l1 1.3A2 2 0 0 1 8 6v6.5l-1.9.9A2 2 0 0 0 5 15.2Z" />
    </svg>
  );
}

export function ChatTrashIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  );
}

export function ChatMoreVerticalIcon(props: ChatIconProps) {
  return (
    <svg
      aria-hidden="true"
      class={props.class ?? "size-3.5 shrink-0"}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <circle cx="12" cy="5" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="12" cy="19" r="1.8" />
    </svg>
  );
}

export function ChatQuoteIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
    </svg>
  );
}

export function ChatHistoryIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-5 shrink-0")}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function ChatChevronLeftIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChatFileIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-4 shrink-0")}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

export function ChatImageIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-4 shrink-0")}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </svg>
  );
}

export function ChatCodeIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-4 shrink-0")}>
      <path d="m16 18 6-6-6-6" />
      <path d="m8 6-6 6 6 6" />
    </svg>
  );
}

export function ChatPaperclipIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

export function ChatExternalLinkIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

export function ChatBookOpenIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z" />
    </svg>
  );
}

export function ChatShieldIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-4 shrink-0")}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

export function ChatTerminalIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m4 17 6-6-6-6" />
      <path d="M12 19h8" />
    </svg>
  );
}

export function ChatListChecksIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m3 17 2 2 4-4" />
      <path d="m3 7 2 2 4-4" />
      <path d="M13 6h8" />
      <path d="M13 12h8" />
      <path d="M13 18h8" />
    </svg>
  );
}

export function ChatSparklesIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6Z" />
      <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z" />
    </svg>
  );
}

export function ChatSlidersIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
      <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChatArrowUpDownIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="m7 15 5 5 5-5" />
      <path d="m7 9 5-5 5 5" />
    </svg>
  );
}

export function ChatCircleDotIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChatMinusCircleIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </svg>
  );
}

export function ChatPlusIcon(props: ChatIconProps) {
  return (
    <svg {...strokeProps(props.class, "size-3.5 shrink-0")}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}
