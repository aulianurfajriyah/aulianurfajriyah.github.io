"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/*
  CircularGallery — pictures arranged on a 3D ring that you drag to spin.
  Written for this site in the spirit of the "Circular Gallery" on 21st.dev
  (which rotates on scroll); this one is draggable, with momentum, snapping,
  arrow buttons and arrow keys.
*/

export type CircularGalleryItem = {
  src: string;
  alt: string;
  /** Short caption shown on the card. */
  caption?: string;
};

export interface CircularGalleryProps {
  items: CircularGalleryItem[];
  className?: string;
  /** Called when clicking empty space around the ring (not a card). */
  onBackgroundClick?: () => void;
  /** Spin on its own. Pauses while dragged and for a few seconds after any interaction. */
  autoPlay?: boolean;
  /** Auto-spin speed in degrees per second. */
  speed?: number;
}

/** Few pictures look sparse on a ring, so repeat them until there are at least `min` slots. */
function fillRing<T>(items: T[], min = 8): { item: T; index: number }[] {
  if (items.length === 0) return [];
  const out: { item: T; index: number }[] = [];
  while (out.length < Math.max(min, items.length)) {
    items.forEach((item, index) => out.push({ item, index }));
  }
  return out;
}

function Card({
  slot,
  rot,
  step,
  radius,
  width,
  height,
  onSelect,
}: {
  slot: { item: CircularGalleryItem; index: number; i: number };
  rot: MotionValue<number>;
  step: number;
  radius: number;
  width: number;
  height: number;
  onSelect: (i: number) => void;
}) {
  const angle = slot.i * step;
  // How far this card is from facing the viewer, in degrees (0 = front).
  const off = useTransform(rot, (r) => {
    const a = (((angle + r) % 360) + 540) % 360 - 180;
    return Math.abs(a);
  });
  const opacity = useTransform(off, [0, 70, 110, 180], [1, 0.75, 0.12, 0]);
  const shade = useTransform(off, [0, 90], [0, 0.45]);

  return (
    <motion.figure
      className="pointer-events-auto absolute left-1/2 top-1/2 m-0 cursor-grab select-none overflow-hidden rounded-2xl bg-card shadow-2xl active:cursor-grabbing"
      style={{
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
        backfaceVisibility: "hidden",
        opacity,
      }}
      onClick={() => onSelect(slot.i)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slot.item.src}
        alt={slot.item.alt}
        draggable={false}
        className="h-full w-full object-cover"
      />
      <motion.div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: shade }} />
      {slot.item.caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-white">
          {slot.item.caption}
        </figcaption>
      )}
    </motion.figure>
  );
}

export function CircularGallery({
  items,
  className,
  onBackgroundClick,
  autoPlay = true,
  speed = 9,
}: CircularGalleryProps) {
  const reduce = !!useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ w: 600, h: 500 });
  const slots = React.useMemo(() => fillRing(items).map((s, i) => ({ ...s, i })), [items]);
  const n = slots.length;
  const step = 360 / Math.max(1, n);
  const rot = useMotionValue(0);
  const [front, setFront] = React.useState(0);
  const drag = React.useRef<{ x: number; r: number; t: number; v: number; moved: boolean } | null>(null);
  // Auto-spin waits until this time (ms) after any interaction.
  const pauseUntil = React.useRef(0);
  const holdAuto = (ms = 3500) => {
    pauseUntil.current = performance.now() + ms;
  };

  React.useEffect(() => {
    if (!autoPlay || reduce) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!drag.current && now > pauseUntil.current && !document.hidden) {
        rot.set(rot.get() - (speed * dt) / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPlay, reduce, speed, rot]);

  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Card size from the space available; ring radius so neighbours don't overlap.
  const height = Math.min(size.h * 0.72, 520);
  const width = Math.min(height * 0.78, size.w * 0.5);
  const radius = Math.round((width / 2 / Math.tan(Math.PI / Math.max(3, n))) * 1.08);

  useMotionValueEvent(rot, "change", (r) => {
    const i = ((Math.round(-r / step) % n) + n) % n;
    setFront((f) => (f === i ? f : i));
  });

  const snapTo = React.useCallback(
    (target: number, velocity = 0) => {
      holdAuto();
      const snapped = Math.round(target / step) * step;
      animate(rot, snapped, reduce ? { duration: 0.2 } : { type: "spring", stiffness: 120, damping: 20, velocity });
    },
    [rot, step, reduce]
  );

  const turn = (d: number) => snapTo(Math.round(rot.get() / step) * step - d * step);

  const select = (i: number) => {
    if (drag.current?.moved) return;
    // Shortest way round to bring slot i to the front.
    const current = rot.get();
    const want = -i * step;
    const diff = ((((want - current) % 360) + 540) % 360) - 180;
    snapTo(current + diff);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    rot.stop();
    holdAuto();
    drag.current = { x: e.clientX, r: rot.get(), t: performance.now(), v: 0, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const now = performance.now();
    const next = d.r + dx * 0.3;
    d.v = ((next - rot.get()) / Math.max(1, now - d.t)) * 1000;
    d.t = now;
    rot.set(next);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    if (d.moved) snapTo(rot.get() + d.v * 0.25, d.v);
    // Let the click handler see `moved` before clearing.
    setTimeout(() => (drag.current = null), 0);
  };

  const current = items[slots[front]?.index ?? 0];

  return (
    <div
      ref={box}
      className={cn("relative h-full w-full touch-pan-y select-none overflow-hidden outline-none", className)}
      style={{ perspective: 1800 }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Project pictures"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") turn(1);
        else if (e.key === "ArrowLeft") turn(-1);
        else return;
        e.preventDefault();
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={(e) => {
        if (e.target === e.currentTarget && !drag.current?.moved) onBackgroundClick?.();
      }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ transformStyle: "preserve-3d", rotateY: rot, z: -radius }}
      >
        {slots.map((slot) => (
          <Card
            key={slot.i}
            slot={slot}
            rot={rot}
            step={step}
            radius={radius}
            width={width}
            height={height}
            onSelect={select}
          />
        ))}
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => turn(-1)}
          aria-label="Previous picture"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-background/90 shadow-lg transition-colors hover:bg-background"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <p className="min-w-[4.5rem] text-center font-mono text-xs text-white/80" aria-live="polite">
          {(slots[front]?.index ?? 0) + 1} / {items.length}
        </p>
        <button
          type="button"
          onClick={() => turn(1)}
          aria-label="Next picture"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-background/90 shadow-lg transition-colors hover:bg-background"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <p className="sr-only">{current?.alt}</p>
    </div>
  );
}

export default CircularGallery;
