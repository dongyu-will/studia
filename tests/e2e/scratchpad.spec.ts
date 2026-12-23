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

test("eraser batches hover and sweeps, clips dirty redraws, and flushes quick flicks", async ({
  page,
}) => {
  const tracker = trackPageErrors(page);
  await page.goto("/#/components/scratchpad");
  const canvas = page.locator('[data-scratchpad-layer="live"]');
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();

  const drawStroke = async (ax: number, ay: number, bx: number, by: number) => {
    await canvas.evaluate(
      async (element, coords) => {
        const live = element as HTMLCanvasElement;
        const r = live.getBoundingClientRect();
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
        send("pointerdown", coords.ax, coords.ay);
        send("pointermove", coords.bx, coords.by);
        send("pointerup", coords.bx, coords.by);
        await new Promise(requestAnimationFrame);
      },
      { ax, ay, bx, by },
    );
  };

  // Horizontal target, vertical intersecting stroke, distant stroke, and quick-flick target.
  await drawStroke(20, 40, 180, 40);
  await drawStroke(100, 15, 100, 100);
  await drawStroke(300, 140, 360, 140);
  await drawStroke(20, 180, 120, 180);

  await page.getByRole("radio", { name: "Eraser" }).click();

  const result = await canvas.evaluate(async (element) => {
    const live = element as HTMLCanvasElement;
    const base = document.querySelector<HTMLCanvasElement>('[data-scratchpad-layer="base"]')!;
    const r = live.getBoundingClientRect();
    const liveCtx = live.getContext("2d")!;
    const baseCtx = base.getContext("2d")!;
    const liveStroke = liveCtx.stroke.bind(liveCtx);
    const baseStroke = baseCtx.stroke.bind(baseCtx);
    let livePaints = 0;
    let basePaints = 0;
    liveCtx.stroke = (path?: Path2D) => {
      livePaints++;
      if (path) liveStroke(path);
      else liveStroke();
    };
    baseCtx.stroke = (path?: Path2D) => {
      basePaints++;
      if (path) baseStroke(path);
      else baseStroke();
    };

    const frame = () => new Promise(requestAnimationFrame);
    const send = (type: string, x: number, y: number, buttons?: number) =>
      live.dispatchEvent(
        new PointerEvent(type, {
          pointerType: "pen",
          pointerId: 7,
          isPrimary: true,
          bubbles: true,
          cancelable: true,
          button: type === "pointermove" ? -1 : 0,
          buttons: buttons ?? (type === "pointerup" ? 0 : 1),
          clientX: r.left + x,
          clientY: r.top + y,
          pressure: 0.5,
        }),
      );
    const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const ink = (c: HTMLCanvasElement, x: number, y: number) => {
      pixel.clearRect(0, 0, 1, 1);
      pixel.drawImage(
        c,
        Math.round((x * c.width) / r.width),
        Math.round((y * c.height) / r.height),
        1,
        1,
        0,
        0,
        1,
        1,
      );
      return pixel.getImageData(0, 0, 1, 1).data[3] > 0;
    };

    // Burst of hover pointermoves in empty space coalesces into 1 live paint.
    livePaints = 0;
    for (let x = 20; x <= 120; x += 10) send("pointermove", x, 230, 0);
    await frame();
    const hoverBurst = livePaints;

    // Drag across the horizontal stroke while preserving the crossing & distant strokes.
    basePaints = 0;
    send("pointerdown", 30, 15, 1);
    livePaints = 0;
    for (let y = 18; y <= 45; y += 3) send("pointermove", 30, y, 1);
    await frame();
    const dragBurst = livePaints;
    await frame();
    const baseErasePaints = basePaints;
    send("pointerup", 30, 45, 0);
    await frame();

    const horizontalErased = !ink(base, 150, 40);
    const crossingPreserved = ink(base, 100, 40);
    const distantPreserved = ink(base, 330, 140);

    // Quick flick without an intermediate rAF must flush pending erase segments on pointerup.
    send("pointerdown", 60, 150, 1);
    send("pointermove", 60, 210, 1);
    send("pointerup", 60, 210, 0);
    await frame();
    await frame();
    const flickErased = !ink(base, 60, 180);

    return {
      hoverBurst,
      dragBurst,
      baseErasePaints,
      horizontalErased,
      crossingPreserved,
      distantPreserved,
      flickErased,
    };
  });

  expect(result).toEqual({
    hoverBurst: 1,
    dragBurst: 1,
    baseErasePaints: 1,
    horizontalErased: true,
    crossingPreserved: true,
    distantPreserved: true,
    flickErased: true,
  });
  tracker.assertNoErrors();
});
