"use client";

import { useEffect, useRef } from "react";

type Model = Awaited<ReturnType<typeof import("./iceModel").makeGlacier>>;

// The three scenes use the same event-driven lifecycle; no animation loop at rest.
export function ArcticCanvas({
  scene,
}: {
  scene: "fjord" | "glacier" | "cavern";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const hero = scene === "fjord";
    const inside = scene === "cavern";
    const landscape = hero || inside;
    const section = canvas.closest<HTMLElement>("section, footer")!;
    const surface = landscape ? section : canvas;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (
      connection?.saveData ||
      !("IntersectionObserver" in window) ||
      !("ResizeObserver" in window)
    )
      return;

    let model: Model | undefined;
    let active = false,
      loading = false,
      stopped = false;
    let pending: WebGLSync | null = null;
    let context: WebGL2RenderingContext | undefined;
    let drawnProgress = -1,
      drawnX = 0,
      drawnY = 0;
    let frame = 0,
      lastFrame = 0,
      x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;

    function clear() {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
      if (pending) context?.deleteSync(pending);
      pending = null;
      context = undefined;
      drawnProgress = -1;
      delete canvas.dataset.ready;
      model?.dispose();
      model = undefined;
    }

    function fail() {
      stopped = true;
      clear();
    }

    // Camera motion is tied to the section, even while the title is sticky.
    function draw(time: number) {
      frame = 0;
      if (!active || !model) return;
      const rect = section.getBoundingClientRect();
      const fraction = hero
        ? -rect.top / rect.height
        : inside
          ? (innerHeight - rect.top) / rect.height
          : (innerHeight * 0.78 - rect.top) /
            (innerHeight * 0.68 + Math.min(260, rect.height * 0.3));
      const progress = Math.min(1, Math.max(0, fraction));
      // The footer is preloaded just below the split. Hold its first
      // render until it actually enters the viewport.
      if (inside && progress === 0) return;
      // Keep camera easing short even when a device renders very few frames.
      const elapsed = lastFrame ? time - lastFrame : 1000 / 60;
      const follow = 1 - Math.exp(-elapsed / 67);
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.006;
      if (!moving) {
        x = targetX;
        y = targetY;
      }
      lastFrame = moving ? time : 0;
      // Scrolling can continue long after the glacier has fully separated.
      if (drawnProgress === progress && drawnX === x && drawnY === y) return;
      try {
        // Never block input waiting for the GPU. Coalesce any intervening
        // scroll events into the latest pose when the last draw finishes.
        if (pending && context) {
          if (
            context.clientWaitSync(pending, 0, 0) === context.TIMEOUT_EXPIRED
          ) {
            requestDraw();
            return;
          }
          context.deleteSync(pending);
          pending = null;
        }
        model.draw(progress, x, y);
        if (context)
          pending = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        drawnProgress = progress;
        drawnX = x;
        drawnY = y;
        if (!canvas.dataset.ready) canvas.dataset.ready = "true";
      } catch {
        fail();
        return;
      }
      if (moving) requestDraw();
    }

    function requestDraw() {
      if (active && model && !frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!model) return;
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      const ratio = landscape ? w / h : 1240 / 832;
      const width = Math.min(w, h * ratio);
      // Bound the framebuffer on high-DPI screens, including tall phones.
      const pixels = Math.round(
        Math.min(
          landscape ? Math.min(1600, Math.sqrt(1250000 * ratio)) : 1100,
          width * Math.min(devicePixelRatio, 1.75),
        ),
      );
      if (!pixels) return;
      const height = Math.round(pixels / ratio);
      if (
        drawnProgress !== -1 &&
        canvas.width === pixels &&
        canvas.height === height
      )
        return;
      model.resize(pixels, height);
      drawnProgress = -1;
      requestDraw();
    }

    async function sync() {
      if (!motion.matches) {
        clear();
        return;
      }
      if (!active || loading || stopped) return;
      if (model) {
        requestDraw();
        return;
      }
      loading = true;
      try {
        const gl = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        if (!gl) {
          fail();
          return;
        }
        const create = inside
          ? (await import("./cavern")).makeCavern
          : hero
            ? (await import("./fjord")).makeFjord
            : (await import("./iceModel")).makeGlacier;
        if (stopped || !motion.matches || !active) return;
        const next = await create(gl);
        if (stopped || !motion.matches) {
          next.dispose();
          return;
        }
        if (!hero) context = gl;
        model = next;
        resize();
      } catch {
        // Keep the prerendered frame for blocked GPU or asset requests.
        fail();
      } finally {
        loading = false;
      }
    }
    function move(event: PointerEvent) {
      if (!pointer.matches || event.pointerType !== "mouse" || !model) return;
      const rect = surface.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) * 2) / rect.width - 1;
      targetY = ((event.clientY - rect.top) * 2) / rect.height - 1;
      requestDraw();
    }
    function reset() {
      targetX = targetY = 0;
      requestDraw();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        void sync();
      },
      { rootMargin: hero ? "0px" : "180px 0px" },
    );
    observer.observe(canvas);
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    motion.addEventListener("change", sync);
    window.addEventListener("scroll", requestDraw, { passive: true });
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", reset);
    canvas.addEventListener("webglcontextlost", fail);
    return () => {
      observer.disconnect();
      sizes.disconnect();
      motion.removeEventListener("change", sync);
      window.removeEventListener("scroll", requestDraw);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", fail);
      fail();
    };
  }, [scene]);
  return <canvas aria-hidden="true" ref={ref} width="620" height="416" />;
}
