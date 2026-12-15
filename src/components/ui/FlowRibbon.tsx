"use client";

import { useEffect, useRef } from "react";

/**
 * Живая лента из частиц: полоса вдоль узла-трилистника, которая медленно
 * закручивается, дышит и слегка следует за курсором. Canvas 2D, без зависимостей.
 * Останавливается вне экрана, в фоновой вкладке и при prefers-reduced-motion.
 */

const PALETTE = {
  light: { accent: [47, 69, 255], teal: [0, 168, 150] },
  dark: { accent: [133, 146, 255], teal: [47, 203, 184] },
};
const COLOR_STEPS = 12;
const ALPHAS = [0.14, 0.26, 0.42, 0.62, 0.9];
const SIZES = [1.0, 1.15, 1.35, 1.6, 1.9];

type Props = {
  className?: string;
  /** 1 — полная плотность (~8 тыс. точек), меньше — для маленьких вставок. */
  density?: number;
  /** Подписи вокруг: число точек, размер, FPS. */
  hud?: boolean;
  /** Скорость анимации. */
  speed?: number;
};

export function FlowRibbon({ className = "", density = 1, hud = false, speed = 1 }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ptsRef = useRef<HTMLSpanElement>(null);
  const sizeRef = useRef<HTMLSpanElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !ctx) return;

    const k = Math.sqrt(density);
    const U = Math.max(70, Math.round(280 * k));
    const V = Math.max(12, Math.round(44 * k));
    const DUST = Math.round(520 * density);
    const total = U * V;
    if (ptsRef.current) ptsRef.current.textContent = `${(total + DUST).toLocaleString("ru-RU")} PTS`;

    // Заранее готовим палитру (цвет × прозрачность) и буферы под каждую кисть.
    const styles: string[] = [];
    let dustStyle = "";
    const paint = () => {
      const { accent, teal } = PALETTE[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];
      styles.length = 0;
      dustStyle = `rgba(${accent.join(",")},0.16)`;
      for (let c = 0; c < COLOR_STEPS; c++) {
        const m = c / (COLOR_STEPS - 1);
        const r = Math.round(accent[0] + (teal[0] - accent[0]) * m);
        const g = Math.round(accent[1] + (teal[1] - accent[1]) * m);
        const b = Math.round(accent[2] + (teal[2] - accent[2]) * m);
        for (const a of ALPHAS) styles.push(`rgba(${r},${g},${b},${a})`);
      }
    };
    paint();
    const buckets = styles.map(() => new Float32Array(total * 2));
    const counts = new Int32Array(styles.length);

    const dust = new Float32Array(DUST * 4);
    for (let i = 0; i < DUST; i++) {
      const r = 1.4 + Math.random() * 2.2;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      dust[i * 4] = r * Math.sin(ph) * Math.cos(th);
      dust[i * 4 + 1] = r * Math.sin(ph) * Math.sin(th);
      dust[i * 4 + 2] = r * Math.cos(ph);
      dust[i * 4 + 3] = Math.random() * Math.PI * 2;
    }

    let w = 0;
    let h = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetX = 0;
    let targetY = 0;

    const center = new Float32Array(3);
    const ahead = new Float32Array(3);
    const curve = (u: number, t: number, out: Float32Array) => {
      out[0] = Math.sin(u) + 2 * Math.sin(2 * u);
      out[1] = Math.cos(u) - 2 * Math.cos(2 * u);
      out[2] = -Math.sin(3 * u) * 1.25 + 0.35 * Math.sin(2 * u + t * 0.7);
    };

    function draw(time: number) {
      if (!ctx || w === 0) return;
      const t = (time / 1000) * speed;
      tiltX += (targetX - tiltX) * 0.04;
      tiltY += (targetY - tiltY) * 0.04;

      const yaw = t * 0.13 + tiltX * 0.6;
      const pitch = 0.62 + tiltY * 0.35;
      const cy0 = Math.cos(yaw);
      const sy0 = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const scale = Math.min(w, h) * 0.118;
      const cx = w / 2;
      const cy = h / 2;
      const F = 5.5;
      counts.fill(0);

      const du = (Math.PI * 2) / U;
      for (let i = 0; i < U; i++) {
        const u = i * du;
        curve(u, t, center);
        curve(u + 0.002, t, ahead);
        // касательная
        let tx = ahead[0] - center[0];
        let ty = ahead[1] - center[1];
        let tz = ahead[2] - center[2];
        const tl = Math.hypot(tx, ty, tz) || 1;
        tx /= tl;
        ty /= tl;
        tz /= tl;
        // нормаль = T × Z, бинормаль = T × N
        let nx = ty;
        let ny = -tx;
        const nz = 0;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        const bx = ty * nz - tz * ny;
        const by = tz * nx - tx * nz;
        const bz = tx * ny - ty * nx;

        const phi = 2 * u + t * 0.55;
        const cphi = Math.cos(phi);
        const sphi = Math.sin(phi);
        const dx = nx * cphi + bx * sphi;
        const dy = ny * cphi + by * sphi;
        const dz = nz * cphi + bz * sphi;
        const width = 0.62 + 0.28 * Math.sin(3 * u - t * 0.8);
        const colorStep = Math.min(COLOR_STEPS - 1, Math.floor((0.5 - 0.5 * Math.cos(u)) * COLOR_STEPS));

        for (let j = 0; j < V; j++) {
          const s = (j / (V - 1)) * 2 - 1;
          const ripple = 0.09 * Math.sin(6 * s + 4 * u + t * 1.6);
          const px = center[0] + dx * s * width + bx * ripple;
          const py = center[1] + dy * s * width + by * ripple;
          const pz = center[2] + dz * s * width + bz * ripple;

          const x1 = px * cy0 - pz * sy0;
          const z1 = px * sy0 + pz * cy0;
          const y1 = py * cp - z1 * sp;
          const z2 = py * sp + z1 * cp;
          const persp = F / (F + z2);

          // ближе — ярче; края и середина ленты — «нити»
          const near = Math.min(1, Math.max(0, (3.2 - z2) / 6.4));
          let level = Math.floor(near * 3.2);
          if (j === 0 || j === V - 1) level += 2;
          else if (j === (V >> 1)) level += 1;
          if (level > 4) level = 4;

          const bi = colorStep * ALPHAS.length + level;
          const n = counts[bi]++;
          const buf = buckets[bi];
          buf[n * 2] = cx + x1 * persp * scale;
          buf[n * 2 + 1] = cy + y1 * persp * scale;
        }
      }

      ctx.clearRect(0, 0, w, h);

      // пыль вокруг
      ctx.fillStyle = dustStyle;
      for (let i = 0; i < DUST; i++) {
        const o = i * 4;
        const drift = Math.sin(t * 0.35 + dust[o + 3]) * 0.12;
        const px = dust[o] + drift;
        const py = dust[o + 1] + Math.cos(t * 0.3 + dust[o + 3]) * 0.12;
        const pz = dust[o + 2];
        const x1 = px * cy0 - pz * sy0;
        const z1 = px * sy0 + pz * cy0;
        const y1 = py * cp - z1 * sp;
        const z2 = py * sp + z1 * cp;
        const persp = F / (F + z2);
        ctx.fillRect(cx + x1 * persp * scale, cy + y1 * persp * scale, 1.2, 1.2);
      }

      for (let b = 0; b < styles.length; b++) {
        const n = counts[b];
        if (!n) continue;
        const size = SIZES[b % ALPHAS.length];
        const buf = buckets[b];
        ctx.fillStyle = styles[b];
        for (let p = 0; p < n; p++) ctx.fillRect(buf[p * 2], buf[p * 2 + 1], size, size);
      }
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let running = false;
    let frames = 0;
    let fpsTime = performance.now();

    const loop = (now: number) => {
      draw(now);
      frames++;
      if (now - fpsTime > 500) {
        if (fpsRef.current) fpsRef.current.textContent = `${Math.round((frames * 1000) / (now - fpsTime))} FPS`;
        frames = 0;
        fpsTime = now;
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      fpsTime = performance.now();
      frames = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sizeRef.current) sizeRef.current.textContent = `${Math.round(w)} × ${Math.round(h)}`;
      if (!running) draw(reduced ? 4000 : performance.now());
    };

    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      targetX = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2;
      targetY = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    // Смена темы: перекрашиваем палитру; если анимация стоит — рисуем кадр сами.
    const themeObserver = new MutationObserver(() => {
      paint();
      if (!running) draw(reduced ? 4000 : performance.now());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    start();

    return () => {
      stop();
      themeObserver.disconnect();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, speed]);

  return (
    <div ref={wrapRef} className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
      {hud && (
        <div className="mono-label pointer-events-none absolute inset-0 text-[10px] text-muted">
          <div className="absolute left-5 top-5 flex items-center gap-2">
            <span ref={ptsRef}>— PTS</span>
            <span className="h-px w-10 origin-left rotate-[24deg] bg-line-strong" />
          </div>
          <div className="absolute bottom-5 right-5 flex items-center gap-2">
            <span className="h-px w-10 origin-right rotate-[24deg] bg-line-strong" />
            <span ref={sizeRef}>—</span>
          </div>
          <div className="absolute bottom-5 left-5 flex items-center gap-3">
            <span className="text-ink">FLUX ›</span>
            <span className="text-teal">
              CANVAS · <span ref={fpsRef}>— FPS</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
