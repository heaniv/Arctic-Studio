"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function snowfall(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const powder = document.createElement("canvas");
  powder.width = powder.height = 32;
  const brush = powder.getContext("2d")!;
  const glow = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.3, "#e4faffce");
  glow.addColorStop(0.59, "#c7f0ff33");
  glow.addColorStop(1, "#bdeeff00");
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 32, 32);
  const flakes = Array.from({ length: 225 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: Math.random() ** 2,
    phase: Math.random() * Math.PI * 2,
  }));
  let w = 0,
    h = 0,
    count = 0;
  const resize = new ResizeObserver(() => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(2000000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    count = Math.min(flakes.length, Math.ceil((w * h) / 6700));
  });
  resize.observe(canvas);

  // Layer slow, distant powder and soft flakes closer to the lens.
  let last = 0;
  function draw(time: number) {
    if (!ctx || !w || !h || time - last < 1 / 36) return;
    last = time;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const { x, y, depth, phase } = flakes[i];
      const breeze = Math.sin(time * 0.63 + phase);
      const left =
        ((x * (w + 96) + time * (6 + depth * 14)) % (w + 96)) -
        48 +
        breeze * (10 + depth * 22);
      const top = ((y * (h + 20) + time * (20 + depth * 52)) % (h + 20)) - 10;
      const size = 1.7 + depth * 3.35;
      const edge = Math.abs(left / w - 0.5) * 2;
      ctx.globalAlpha = (0.34 + 0.54 * edge ** 2) * (0.8 + 0.2 * breeze);
      ctx.drawImage(powder, left - size, top - size, 2 * size, 2 * size);
    }
  }
  gsap.ticker.add(draw);
  return () => {
    resize.disconnect();
    gsap.ticker.remove(draw);
  };
}

export default function Weather() {
  const snow = useRef<HTMLCanvasElement>(null);
  const crystal = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const stop = snowfall(snow.current!);
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { start: 0, end: "max", scrub: 0.35 },
      })
      .to(crystal.current, { yPercent: 100 })
      .to(
        crystal.current!.querySelector("g"),
        { rotation: 420, svgOrigin: "0 0" },
        0,
      );

    // Keep idle sections still. ScrollTrigger only controls playback here,
    // so the coastline keeps moving while someone reads Services.
    for (const chart of document.querySelectorAll(".contours")) {
      const wave = gsap.timeline({
        repeat: -1,
        yoyo: true,
        scrollTrigger: {
          trigger: chart,
          toggleActions: "play pause resume pause",
        },
        defaults: { duration: 4.8, ease: "sine.inOut" },
      });
      wave
        .to(chart.querySelector(".ridgeline"), {
          attr: {
            d: "M296 -110 Q315 31 406 64 T476 205 C410 316 535 251 555 323 S518 487 421 455 C330 425 365 490 313 522 C222 578 202 505 124 551 Q27 586 -110 546",
          },
        })
        .to(chart.querySelector(".ridgeline"), {
          attr: {
            d: "M296 -110 Q230 6 342 100 T437 222 C430 262 596 305 605 385 S486 465 424 413 C366 364 309 455 296 484 C238 622 192 560 151 590 Q74 654 -110 546",
          },
        });
      gsap.to(chart.querySelectorAll(".glint"), {
        attr: { "stroke-dashoffset": "-=881" },
        duration: 12,
        ease: "none",
        repeat: -1,
        scrollTrigger: {
          trigger: chart,
          toggleActions: "play pause resume pause",
        },
      });
    }
    return stop;
  });

  return (
    <>
      <canvas className="snowfall" ref={snow} aria-hidden="true" />
      <div className="ice-track" aria-hidden="true">
        <div className="crystal" ref={crystal}>
          <svg
            viewBox="-20 -20 40 40"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.45"
          >
            <g>
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle})`}
                  d="M0 0V-18 M-4 -14L0 -10L4 -14 M-3.5 -6L0 -8L3.5 -6 M0 -5L4.33 -2.5"
                />
              ))}
            </g>
          </svg>
        </div>
      </div>
    </>
  );
}
