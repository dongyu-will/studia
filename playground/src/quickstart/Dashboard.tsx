import { createSignal } from "solid-js";
import { StudiaProvider } from "studia-ui";
import {
  BentoGridCanvas,
  BentoWidgetDock,
  createBentoGridEditor,
  type BentoGridItem,
} from "studia-ui/cards";
import "./app.css";

export default function App() {
  const [items, setItems] = createSignal<BentoGridItem<"note">[]>([]);
  const editor = createBentoGridEditor({
    items,
    onCommit: setItems,
    initialEditMode: true,
    cols: 3,
    widgets: {
      note: {
        id: "note",
        label: "便签",
        allowMultiple: true,
        defaultW: 1,
        defaultH: 1,
        minW: 1,
        minH: 1,
        maxW: 3,
        maxH: 2,
      },
    },
  });

  return (
    <StudiaProvider>
      <BentoWidgetDock editor={editor} />
      <BentoGridCanvas
        editor={editor}
        renderWidget={(item) => <strong>{item.instanceId}</strong>}
      />
    </StudiaProvider>
  );
}
