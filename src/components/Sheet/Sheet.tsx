import {
  createDrawerController as createSheetController,
  Drawer as UiDrawer,
  DrawerBackdrop as UiDrawerBackdrop,
  DrawerClose as UiDrawerClose,
  DrawerContent as UiDrawerContent,
  DrawerDescription as UiDrawerDescription,
  DrawerHandle as UiDrawerHandle,
  DrawerOutlet as UiDrawerOutlet,
  DrawerShortcut as UiDrawerShortcut,
  DrawerTitle as UiDrawerTitle,
  DrawerTrigger as UiDrawerTrigger,
  sheetPhysics,
  type DrawerBackdropState as SheetBackdropState,
  type DrawerContentState as SheetContentState,
  type DrawerController as SheetController,
  type DrawerDismissReason as SheetDismissReason,
  type DrawerHandleState as SheetHandleState,
  type DrawerOpenChangeReason as SheetOpenChangeReason,
  type DrawerOptions,
  type DrawerOutletState as SheetOutletState,
  type DrawerProps,
  type DrawerSide as SheetSide,
  type SnapPoint as SheetSnapPoint,
} from "@ui-sdk/solid/drawer";
import type { JSX } from "@solidjs/web";
import { createContext, createMemo, omit, Show, useContext, type Accessor } from "solid-js";
import { useStudia } from "../../provider";
import { resolveSheetSide } from "./presentation";

const SheetSideContext = createContext<Accessor<SheetSide>>(() => "right");

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.9em]"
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

export type SheetProps = DrawerProps;

export function Sheet(props: SheetProps) {
  const studia = useStudia();
  const resolvedSide = createMemo(() => resolveSheetSide(props.side, studia.platform()));

  return (
    <SheetSideContext value={resolvedSide}>
      <UiDrawer {...props} side={resolvedSide()} />
    </SheetSideContext>
  );
}

export { UiDrawerOutlet as SheetOutlet, UiDrawerTrigger as SheetTrigger };

export interface SheetBackdropProps extends Omit<Parameters<typeof UiDrawerBackdrop>[0], "class"> {
  class?: string;
}

export function SheetBackdrop(props: SheetBackdropProps) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiDrawerBackdrop
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      class={() => (props.class ? `st-sheet-backdrop ${props.class}` : "st-sheet-backdrop")}
    />
  );
}

export type SheetContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiDrawerContent<Payload>>[0],
  "class" | "children"
> & {
  hideHandle?: boolean;
  class?: string;
  children?: JSX.Element | ((state: SheetContentState<Payload>) => JSX.Element);
};

export function SheetContent<Payload = unknown>(props: SheetContentProps<Payload>) {
  const studia = useStudia();
  const side = useContext(SheetSideContext);
  const rest = omit(props, "hideHandle", "class", "children");

  return (
    <UiDrawerContent<Payload>
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class ? `st-sheet-content st-popover ${props.class}` : "st-sheet-content st-popover"
      }
    >
      {(state) => (
        <>
          <Show when={!props.hideHandle && side() === "bottom"}>
            <UiDrawerHandle class="st-sheet-handle st-focus-ring" aria-label="Resize sheet" />
          </Show>
          {typeof props.children === "function" ? props.children(state) : props.children}
        </>
      )}
    </UiDrawerContent>
  );
}

export interface SheetHandleProps extends Omit<Parameters<typeof UiDrawerHandle>[0], "class"> {
  class?: string;
}

export function SheetHandle(props: SheetHandleProps) {
  const rest = omit(props, "class");
  return (
    <UiDrawerHandle
      {...rest}
      class={() =>
        props.class
          ? `st-sheet-handle st-focus-ring ${props.class}`
          : "st-sheet-handle st-focus-ring"
      }
    />
  );
}

export interface SheetTitleProps extends Omit<Parameters<typeof UiDrawerTitle>[0], "class"> {
  class?: string;
}

export function SheetTitle(props: SheetTitleProps) {
  const rest = omit(props, "class");
  return (
    <UiDrawerTitle
      {...rest}
      class={() => (props.class ? `st-sheet-title ${props.class}` : "st-sheet-title")}
    />
  );
}

export interface SheetDescriptionProps extends Omit<
  Parameters<typeof UiDrawerDescription>[0],
  "class"
> {
  class?: string;
}

export function SheetDescription(props: SheetDescriptionProps) {
  const rest = omit(props, "class");
  return (
    <UiDrawerDescription
      {...rest}
      class={() => (props.class ? `st-sheet-description ${props.class}` : "st-sheet-description")}
    />
  );
}

export interface SheetCloseProps extends Omit<
  Parameters<typeof UiDrawerClose>[0],
  "class" | "children"
> {
  icon?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function SheetClose(props: SheetCloseProps) {
  const rest = omit(props, "icon", "class", "children");
  return (
    <UiDrawerClose
      {...rest}
      aria-label={props["aria-label"] ?? (props.icon ? "Close sheet" : undefined)}
      class={() => {
        const base = props.icon ? "st-sheet-close-icon st-focus-ring" : "st-focus-ring";
        return props.class ? `${base} ${props.class}` : base;
      }}
    >
      <Show when={props.children === undefined && props.icon} fallback={props.children}>
        <CloseIcon />
      </Show>
    </UiDrawerClose>
  );
}

export {
  createSheetController,
  resolveSheetSide,
  sheetPhysics,
  UiDrawerShortcut as SheetShortcut,
  type DrawerOptions as SheetOptions,
  type SheetBackdropState,
  type SheetContentState,
  type SheetController,
  type SheetDismissReason,
  type SheetHandleState,
  type SheetOpenChangeReason,
  type SheetOutletState,
  type SheetSide,
  type SheetSnapPoint,
};
