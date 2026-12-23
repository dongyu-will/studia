import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("freehand batches a burst, commits pending points and drops cancelled previews", async ({
  page,
}) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/scratchpad");
  const canvas = page.locator('[data-scratchpad-layer="live"]');
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const result = await canvas.evaluate(async (element) => {
    const live = element as HTMLCanvasElement;
    const base = document.querySelector<HTMLCanvasElement>('[data-scratchpad-layer="base"]')!;
    const r = live.getBoundingClientRect();
    const ctx = live.getContext("2d")!;
    const stroke = ctx.stroke.bind(ctx);
    let paints = 0;
    ctx.stroke = (path?: Path2D) => {
      paints++;
      if (path) stroke(path);
      else stroke();
    };
    const frame = () => new Promise(requestAnimationFrame);
    const send = (type: string, x: number, y: number) =>
      live.dispatchEvent(
        new PointerEvent(type, {
          pointerType: "pen",
          pointerId: 7,
          isPrimary: true,
          bubbles: true,
          cancelable: true,
          button: type === "pointermove" ? -1 : 0,
          buttons: type === "pointerup" ? 0 : 1,
          clientX: r.left + x,
          clientY: r.top + y,
          pressure: 0.5,
        }),
      );
    const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const ink = (canvas: HTMLCanvasElement, x: number, y: number) => {
      pixel.clearRect(0, 0, 1, 1);
      pixel.drawImage(
        canvas,
        Math.round((x * canvas.width) / r.width),
        Math.round((y * canvas.height) / r.height),
        1,
        1,
        0,
        0,
        1,
        1,
      );
      return pixel.getImageData(0, 0, 1, 1).data[3] > 0;
    };
    send("pointerdown", 10, 30);
    for (let x = 12; x <= 90; x += 2) send("pointermove", x, 30);
    await frame();
    const preview = ink(live, 50, 30);
    const burst = paints;
    send("pointermove", 140, 30);
    send("pointerup", 140, 30);
    await frame();
    const committed = ink(base, 130, 30);
    send("pointerdown", 10, 60);
    send("pointermove", 120, 60);
    send("pointercancel", 120, 60);
    await frame();
    return {
      preview,
      burst,
      committed,
      ghost: ink(live, 50, 30) || ink(live, 50, 60) || ink(base, 50, 60),
    };
  });
  expect(result).toEqual({ preview: true, burst: 1, committed: true, ghost: false });
  tracker.assertNoErrors();
});
