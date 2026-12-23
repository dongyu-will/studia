import { createSignal } from "solid-js";
import { Button, StudiaProvider, Switch } from "studia-ui";
import { SettingsDialogShell } from "studia-ui/shell";
import "./app.css";

export default function App() {
  const [open, setOpen] = createSignal(false);
  const [compact, setCompact] = createSignal(false);
  const rows = [
    {
      title: "紧凑模式",
      keywords: ["密度"],
      renderControl: () => (
        <Switch aria-label="紧凑模式" checked={compact()} onCheckedChange={setCompact} />
      ),
    },
  ];

  return (
    <StudiaProvider>
      <Button onClick={() => setOpen(true)}>打开设置</Button>
      <SettingsDialogShell
        open={open()}
        onOpenChange={setOpen}
        items={[{ id: "general", label: "常规", sections: [{ title: "显示", rows }] }]}
      />
    </StudiaProvider>
  );
}
