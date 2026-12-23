import { createSignal } from "solid-js";
import { Button, StudiaProvider } from "studia-ui";
import { MobileSheet } from "studia-ui/mobile";
import { AppToastHost, toast } from "studia-ui/toast";
import "./app.css";

export default function App() {
  const [open, setOpen] = createSignal(false);
  const [sort, setSort] = createSignal("最近更新");

  function choose(label: string) {
    setSort(label);
    setOpen(false);
    toast.success(`已按${label}排序`);
  }

  return (
    <StudiaProvider>
      <Button onClick={() => setOpen(true)}>排序 · {sort()}</Button>
      <MobileSheet
        open={open()}
        onOpenChange={setOpen}
        ariaLabel="选择排序"
        title="选择排序"
        bodyClass="grid gap-2"
      >
        <Button onClick={() => choose("最近更新")}>最近更新</Button>
        <Button onClick={() => choose("创建时间")}>创建时间</Button>
      </MobileSheet>
      <AppToastHost />
    </StudiaProvider>
  );
}
