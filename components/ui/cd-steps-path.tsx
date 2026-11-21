"use client"
import * as React from "react"
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion"
import { ArrowLeft, ArrowRight, Moon, Pause, Play, RotateCcw, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PathStep {
  id: string
  title: string
  /** Line under the title, e.g. the role. */
  subtitle?: string
  body?: string
  icon?: React.ReactNode
  /** Short label shown on the route and as the card's big number, e.g. "2024". */
  year?: string
  /** Highlighted date range on the card, e.g. "Nov 2024 – Present". */
  period?: string
}
export interface StepsPathProps {
  steps: PathStep[]
  title?: string
  defaultStep?: number
  /** "system" follows prefers-color-scheme until the toggle is pressed. */
  theme?: "system" | "light" | "dark"
  /** Hex driving the gold accent glow, exposed as a CSS variable (--sp-gold) so a consumer never has to override a raw literal. */
  accentColor?: string
  /** Starts the route auto-advancing; the play/pause control still lets a visitor take over at any time. */
  autoPlay?: boolean
  /** Milliseconds between auto-advanced steps. */
  autoPlayInterval?: number
  onChange?: (index: number) => void
  /** Called when the centred card is clicked (a tap, not a swipe). */
  onCardClick?: (index: number) => void
  /** Show the title / status line and the play + theme buttons. */
  showHeader?: boolean
  /** When true the last step's button says "Start over" and loops; when false it simply stops. */
  loop?: boolean
  /** Helper line between the previous / next buttons. */
  hint?: string
  /** Show the Next / Start over button. */
  showNext?: boolean
  className?: string
}

const GOLD = "var(--sp-gold)"
const PH = 92, PAD = 26
// A straight, level route; years sit just under each waypoint.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const wave = (_t: number) => 34

function StepCard({ s, i, pos, w, reduce, active, total }: { s: PathStep; i: number; pos: MotionValue<number>; w: number; reduce: boolean; active: boolean; total: number }) {
  const d = useTransform(pos, (p) => i - p)
  const x = useTransform(d, (v) => (reduce ? v * (w + 16) : Math.sign(v) * Math.min(Math.abs(v), 1) * w * 0.7 + Math.max(0, Math.abs(v) - 1) * w * 0.2 * Math.sign(v)))
  const rotateY = useTransform(d, (v) => (reduce ? 0 : Math.max(-1.3, Math.min(1.3, v)) * -30))
  const scale = useTransform(d, (v) => (reduce ? 1 : 1 - Math.min(Math.abs(v), 2) * 0.1))
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * (reduce ? 1 : 0.45)))
  const zi = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10))
  const num = useTransform(d, (v) => (reduce ? 0 : v * -30))
  return (
    <motion.li data-i={i} aria-hidden={!active} aria-roledescription="slide" aria-label={`${s.period ?? `Step ${i + 1} of ${total}`}: ${s.title}`} className="absolute left-1/2 top-0 list-none" style={{ width: w, marginLeft: -w / 2, x, rotateY, scale, opacity, zIndex: zi }}>
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary/40 shadow-[0_26px_44px_-28px_color-mix(in_oklab,var(--primary)_75%,transparent)]">
        <motion.span aria-hidden className={cn("pointer-events-none absolute select-none font-black leading-none tracking-tighter text-primary/10", s.year ? "-right-1 -top-3 text-[64px]" : "-right-2 -top-6 text-[120px]")} style={{ x: num }}>{s.year ?? i + 1}</motion.span>
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl text-primary-foreground" style={{ background: `linear-gradient(135deg,var(--primary),${GOLD})` }}>{s.icon ?? <span className="font-bold">{i + 1}</span>}</span>
          {!s.period && <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Step {i + 1}</p>}
        </div>
        <h3 className="relative mt-4 text-2xl font-bold leading-tight tracking-tight">{s.title}</h3>
        {s.subtitle && <p className="relative mt-1 text-base font-semibold text-primary">{s.subtitle}</p>}
        {s.period && <p className="relative mt-3 text-sm tabular-nums text-muted-foreground">{s.period}</p>}
        {s.body && <p className="relative mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>}
      </div>
    </motion.li>
  )
}

function useDark(theme: "system" | "light" | "dark") {
  const [dark, setDark] = React.useState(theme === "dark")
  React.useEffect(() => {
    if (theme !== "system") { setDark(theme === "dark"); return }
    const m = window.matchMedia("(prefers-color-scheme: dark)"); setDark(m.matches)
    const f = (e: MediaQueryListEvent) => setDark(e.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f)
  }, [theme])
  return [dark, setDark] as const
}

export function StepsPath({ steps, title = "How it works", defaultStep = 0, theme = "system", accentColor = "#f0b90b", autoPlay = false, autoPlayInterval = 3200, onChange, onCardClick, showHeader = true, loop = true, hint = "Drag the knob along the route, or swipe the cards", showNext = true, className }: StepsPathProps) {
  const reduce = !!useReducedMotion()
  const [dark, setDark] = useDark(theme)
  const n = steps.length, last = Math.max(1, n - 1)
  const box = React.useRef<HTMLDivElement>(null)
  const [W, setW] = React.useState(520)
  const [step, setStep] = React.useState(defaultStep)
  const [burst, setBurst] = React.useState(0)
  const [playing, setPlaying] = React.useState(autoPlay)
  const stepRef = React.useRef(step)
  const pos = useMotionValue(defaultStep)
  const sp = useSpring(pos, { stiffness: 400, damping: 40 })
  const Wr = React.useRef(W)
  React.useLayoutEffect(() => { stepRef.current = step; Wr.current = W }, [step, W])
  const drag = React.useRef<{ v: number; t: number; p: number; kind: "knob" | "card"; x: number; idx: number } | null>(null)
  React.useEffect(() => {
    const el = box.current; if (!el) return
    const f = () => setW(el.offsetWidth); const ro = new ResizeObserver(f); ro.observe(el); f(); return () => ro.disconnect()
  }, [])
  useMotionValueEvent(pos, "change", (v) => { const r = Math.max(0, Math.min(n - 1, Math.round(v))); setStep((s) => (s === r ? s : r)) })
  const px = (t: number) => PAD + t * (Wr.current - PAD * 2)
  const route = React.useMemo(() => Array.from({ length: 90 }, (_, i) => { const t = i / 89; return `${i ? "L" : "M"}${(PAD + t * (W - PAD * 2)).toFixed(1)} ${wave(t).toFixed(1)}` }).join(" "), [W])
  const filled = useTransform(sp, (v) => { const tc = Math.max(0, Math.min(1, v / last)); const c = Math.max(2, Math.round(tc * 90)); return Array.from({ length: c }, (_, i) => { const t = (i / (c - 1)) * tc; return `${i ? "L" : "M"}${px(t).toFixed(1)} ${wave(t).toFixed(1)}` }).join(" ") })
  const kx = useTransform(sp, (v) => px(v / last) - 22), ky = useTransform(sp, (v) => wave(v / last) - 22)
  const settle = React.useCallback((target: number, velocity = 0) => {
    const t = Math.max(0, Math.min(n - 1, target)); setStep(t); onChange?.(t)
    animate(pos, t, reduce ? { duration: 0.2 } : { type: "spring", stiffness: 160, damping: 17, velocity }).then(() => { if (!reduce) setBurst((b) => b + 1) })
  }, [n, onChange, pos, reduce])

  /* autoplay: advances on an interval, skips a tick mid-drag, and yields the moment a visitor takes manual control */
  React.useEffect(() => {
    if (!playing || n < 2) return
    const id = window.setInterval(() => {
      if (drag.current) return
      const s = stepRef.current
      settle(s >= n - 1 ? 0 : s + 1)
    }, Math.max(900, autoPlayInterval))
    return () => window.clearInterval(id)
  }, [playing, n, autoPlayInterval, settle])

  // Cards grow with the stage so wide screens are used, but never wider than 440px or the stage itself.
  const cw = Math.max(220, Math.min(440, W - 60, Math.max(300, W * 0.4)))
  const begin = (kind: "knob" | "card") => (e: React.PointerEvent) => { setPlaying(false); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); pos.stop(); const hit = (e.target as HTMLElement).closest("li[data-i]"); drag.current = { v: 0, t: performance.now(), p: pos.get(), kind, x: e.clientX, idx: hit ? Number(hit.getAttribute("data-i")) : -1 } }
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    let next: number
    if (d.kind === "knob") { const b = box.current!.getBoundingClientRect(); next = ((e.clientX - b.left - PAD) / (W - PAD * 2)) * last }
    else next = d.p - (e.clientX - d.x) / (cw * 0.7)
    const now = performance.now(); const cur = pos.get(); d.v = (next - cur) / Math.max(1, now - d.t) * 1000; d.t = now
    pos.set(Math.max(-0.2, Math.min(n - 0.8, next)))
  }
  const end = (e?: React.PointerEvent) => {
    const d = drag.current; drag.current = null; if (!d) return
    // A tap on a card (no real movement): open the centred card, or bring a side card to the centre.
    if (d.kind === "card" && e && Math.abs(e.clientX - d.x) < 6 && d.idx >= 0) {
      if (d.idx === stepRef.current) { settle(stepRef.current); onCardClick?.(d.idx) } else settle(d.idx)
      return
    }
    settle(Math.round(pos.get() + d.v * 0.1), d.v)
  }
  const key = (e: React.KeyboardEvent) => {
    const m: Record<string, number> = { ArrowRight: step + 1, ArrowUp: step + 1, ArrowLeft: step - 1, ArrowDown: step - 1, Home: 0, End: n - 1 }
    if (e.key in m) { e.preventDefault(); setPlaying(false); settle(m[e.key]) }
  }
  const btn = "grid size-11 place-items-center rounded-full border border-border bg-card outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-35"
  const isLast = step === n - 1
  return (
    <div data-theme="burgundy" className={cn(dark && "dark", "w-full")} style={{ "--sp-gold": accentColor } as React.CSSProperties}>
      <section aria-roledescription="carousel" aria-label={title} className={cn("relative w-full overflow-hidden rounded-3xl border border-border bg-background p-5 pb-6 text-foreground", className)}>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(60% 40% at 50% 0%, color-mix(in oklab, ${GOLD} 20%, transparent), transparent), radial-gradient(50% 40% at 100% 100%, color-mix(in oklab, var(--primary) 16%, transparent), transparent)` }} />
        {showHeader && <div className="relative flex items-center justify-between">
          <div><h2 className="text-lg font-semibold tracking-tight">{title}</h2><p className="text-sm tabular-nums text-muted-foreground" aria-live="polite">{steps[step]?.period ? <><span className="font-semibold text-primary">{steps[step].period}</span> · {steps[step].title}</> : <>Step {step + 1} of {n}: {steps[step]?.title}</>}{playing ? " · autoplaying" : ""}</p></div>
          <div className="flex items-center gap-2">
            <button type="button" aria-pressed={playing} aria-label={playing ? "Pause autoplay" : "Play autoplay"} onClick={() => setPlaying((p) => !p)} className={btn}>{playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}</button>
            <button type="button" aria-pressed={dark} aria-label="Dark theme" onClick={() => setDark((v) => !v)} className={btn}>{dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}</button>
          </div>
        </div>}

        <div ref={box} className="relative mt-3 touch-none select-none" style={{ height: PH }}>
          <svg width={W} height={PH} className="absolute inset-0 overflow-visible" aria-hidden>
            <defs><linearGradient id="sp-grad" gradientUnits="userSpaceOnUse" x1={PAD} y1={0} x2={W - PAD} y2={0}><stop offset="0" stopColor="var(--primary)" /><stop offset="1" stopColor={GOLD} /></linearGradient></defs>
            <path d={route} fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 11" className="stroke-border" />
            <motion.path d={filled} fill="none" strokeWidth="6" strokeLinecap="round" stroke="url(#sp-grad)" style={{ filter: "drop-shadow(0 0 6px color-mix(in oklab, var(--primary) 55%, transparent))" }} />
          </svg>
          {steps.map((s, i) => {
            const t = i / last
            return (
              <button key={s.id} type="button" tabIndex={-1} aria-label={`Go to ${s.year ?? `step ${i + 1}`}: ${s.title}`} onClick={() => { setPlaying(false); settle(i) }} className="absolute grid size-11 place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" style={{ left: PAD + t * (W - PAD * 2) - 22, top: wave(t) - 22 }}>
                <motion.span className={cn("grid size-7 place-items-center rounded-full border-2 text-xs font-bold", i === step ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")} animate={{ scale: i === step ? 1.15 : 1 }} transition={{ type: "spring", stiffness: 400, damping: 16 }}>
                  {s.year ? null : i + 1}
                </motion.span>
                {s.year && (
                  <span className={cn("absolute left-1/2 top-full -translate-x-1/2 -mt-1 text-xs font-bold tabular-nums tracking-tight transition-colors", i === step ? "text-primary" : "text-muted-foreground")}>{s.year}</span>
                )}
              </button>
            )
          })}
          <motion.div className="absolute left-0 top-0 size-11" style={{ x: kx, y: ky }}>
            {burst > 0 && !reduce && (
              <span key={burst} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
                {Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return <motion.span key={k} className="absolute -ml-[3px] -mt-[3px] block size-1.5 rounded-full" style={{ background: k % 2 ? GOLD : "var(--primary)" }} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, opacity: 0, scale: 0.2 }} transition={{ duration: 0.7, ease: "easeOut" }} /> })}
              </span>
            )}
            <div role="slider" tabIndex={0} aria-label="Step" aria-orientation="horizontal" aria-valuemin={1} aria-valuemax={n} aria-valuenow={step + 1} aria-valuetext={`${steps[step]?.period ?? `Step ${step + 1}`}: ${steps[step]?.title}`} onKeyDown={key} onPointerDown={begin("knob")} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
              className="grid size-11 cursor-grab place-items-center rounded-full outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <motion.span className="block size-7 rounded-full border-[3px] border-card" style={{ background: `linear-gradient(135deg,${GOLD},var(--primary))`, boxShadow: `0 0 0 2px var(--primary), 0 8px 18px -4px color-mix(in oklab, var(--primary) 70%, transparent)` }} whileTap={reduce ? undefined : { scale: 1.2 }} />
            </div>
          </motion.div>
        </div>

        <div onPointerDown={begin("card")} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="relative mt-2 h-[13.5rem] touch-pan-y cursor-grab select-none active:cursor-grabbing" style={{ perspective: 1000 }}>
          <ul className="relative h-full">{steps.map((s, i) => <StepCard key={s.id} s={s} i={i} pos={pos} w={cw} reduce={reduce} active={i === step} total={n} />)}</ul>
        </div>

        <div className="relative mt-3 flex items-center justify-between gap-3">
          <button type="button" className={btn} aria-label="Previous step" disabled={step === 0} onClick={() => { setPlaying(false); settle(step - 1) }}><ArrowLeft className="size-4" aria-hidden /></button>
          <p className="text-center text-xs text-muted-foreground">{hint}</p>
          {showNext ? (
            <button type="button" disabled={!loop && isLast} onClick={() => { setPlaying(false); settle(isLast ? (loop ? 0 : step) : step + 1) }} className="flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-35 disabled:hover:scale-100">
              {isLast && loop ? <>Start over <RotateCcw className="size-4" aria-hidden /></> : <>Next <ArrowRight className="size-4" aria-hidden /></>}
            </button>
          ) : (
            <span className="size-11" aria-hidden />
          )}
        </div>
      </section>
    </div>
  )
}
