"use client"

import * as React from "react"

/*
  Journal spread carousel — a 3D stack of open double pages you can drag,
  swipe, arrow-key or click through.

  Adapted for this site:
  - The handwriting face comes from next/font (Caveat, `--font-hand`)
    instead of an embedded base64 woff2.
  - Colours follow the site palette (deep violet stage, warm paper).
  - The decorative toolbar chips and the more/share/delete/add bar were
    replaced with working previous / next controls and a page counter.
*/

/** A photo pinned to a spread. x / y / w are percentages of the whole spread. */
export type JournalPrint = {
  src: string
  alt?: string
  x: number
  y: number
  w: number
  rotate?: number
  caption?: string
  /** A strip of washi tape across the top instead of a polaroid border. */
  tape?: boolean
  /** CSS aspect-ratio for the photo, e.g. "1 / 1". Defaults to 4 / 5. */
  aspect?: string
}

/** A handwritten note on a spread. x / y / w are percentages of the whole spread. */
export type JournalNote = {
  x: number
  y: number
  w: number
  title?: string
  body?: string
  rotate?: number
  /** "card" sits on a torn paper slip; "ink" writes straight onto the photo. */
  style?: "card" | "ink"
}

/** One open double page. The image runs across both pages and folds at the spine. */
export type JournalSpread = {
  id?: string
  label?: string
  image?: string
  alt?: string
  imagePosition?: string
  /** Paper colour when there is no image, or under it while it loads. */
  paper?: string
  prints?: JournalPrint[]
  notes?: JournalNote[]
}

export interface JournalSpreadCarouselProps {
  spreads: JournalSpread[]
  title?: string
  /** The line under the title. Defaults to the page count. */
  meta?: string
  height?: string
  initialIndex?: number
  /** Milliseconds between automatic page turns; false turns it off. Stops on the first touch. */
  autoPlay?: number | false
  onIndexChange?: (index: number) => void
  className?: string
}

// #region pose
const OPEN = 5 // the centre spread's slight V at the spine, degrees
const SIDE = 80 // how far a stacked page turns towards the middle
const FOLD = 174 // a page folding shut over its partner

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

/** Spread shape for a stage: 5:4 on wide stages, taller pages on a portrait phone. */
export function spreadAspect(stageW: number, stageH: number): number {
  return stageW < 640 && stageH > stageW ? 0.86 : 1.25
}

/** Spread width for a stage, keeping room for the side stacks. */
export function spreadWidth(stageW: number, stageH: number): number {
  if (stageW <= 0 || stageH <= 0) return 0
  const narrow = stageW < 640
  return Math.round(
    Math.min(stageW * (narrow ? 0.84 : 0.54), stageH * 0.9 * spreadAspect(stageW, stageH), 980)
  )
}

/**
 * Where spread `p` steps from the centre sits. 0 is open in the middle; ±1 is the first
 * page of each stack, and further ones step outwards and back.
 */
export function poseFor(p: number, w: number) {
  const d = Math.abs(p)
  const a = d < 1 ? d : 1
  const s = p < 0 ? -1 : 1
  const out = d > 1 ? d - 1 : 0
  const x = s * (a * (w * 0.5 + w * 0.03) + out * w * 0.055)
  const z = -(a * w * 0.42 + out * w * 0.06)
  // Pages on the side they stack to turn edge-on; the other page folds shut over them.
  // The fold eases in (a * a) so the leaving and arriving spreads overlap mid-turn.
  const fold = a * a
  const left = p > 0 ? OPEN + (FOLD - OPEN) * fold : OPEN + (SIDE - OPEN) * a
  const right = p < 0 ? -(OPEN + (FOLD - OPEN) * fold) : -(OPEN + (SIDE - OPEN) * a)
  const shade = (deg: number) => clamp((Math.abs(deg) - OPEN) / 95, 0, 0.62)
  return {
    x,
    z,
    left,
    right,
    shadeLeft: shade(left),
    shadeRight: shade(right),
    opacity: clamp(7.2 - d, 0, 1),
    hidden: d > 7.2,
  }
}

/** Where a drag lets go: the nearest spread, nudged by the flick. */
export function settle(pos: number, velocity: number, n: number): number {
  return clamp(Math.round(pos + clamp(velocity * 0.18, -1.5, 1.5)), 0, Math.max(0, n - 1))
}

/** Tween length for a jump of `steps` spreads; longer jumps riffle faster per page. */
export function durationFor(steps: number): number {
  return steps <= 0 ? 0 : Math.round(560 * Math.sqrt(Math.min(steps, 12)))
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}
// #endregion

const HAND = "var(--font-hand),'Segoe Print','Bradley Hand',cursive"

const CSS =
  ".jsc-root{position:relative;width:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;" +
  "background:transparent;color:var(--foreground);" +
  "font-family:var(--font-geist-sans),system-ui,-apple-system,'Segoe UI',sans-serif;outline:none;user-select:none;-webkit-user-select:none;container-type:inline-size}" +
  ".jsc-root:focus-visible{box-shadow:inset 0 0 0 2px var(--ring)}" +
  ".jsc-head{padding:clamp(18px,2.4cqi,32px) 16px 0;text-align:center;pointer-events:none}" +
  ".jsc-title{margin:0;font-family:var(--font-fraunces),Georgia,serif;font-weight:400;font-size:clamp(24px,3cqi,42px);letter-spacing:-.02em;line-height:1.1}" +
  ".jsc-meta{display:inline-block;margin-top:.5em;font-family:var(--font-geist-mono),monospace;font-size:clamp(10px,.9cqi,12px);letter-spacing:.18em;text-transform:uppercase;color:rgba(246,243,255,.65)}" +
  ".jsc-stage{position:relative;margin-top:clamp(8px,1.5cqi,24px);touch-action:pan-y;cursor:grab}" +
  ".jsc-stage[data-drag]{cursor:grabbing}" +
  ".jsc-floor{position:absolute;left:50%;top:50%;width:calc(var(--jsc-w) * 1.3);height:calc(var(--jsc-h) * .14);transform:translate(-50%,calc(var(--jsc-h) * .46));" +
  "background:radial-gradient(closest-side,rgba(23,21,28,.32),rgba(23,21,28,0));pointer-events:none}" +
  ".jsc-view{position:absolute;inset:0;perspective:calc(var(--jsc-w) * 2.3);perspective-origin:50% 46%}" +
  ".jsc-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}" +
  ".jsc-item{position:absolute;left:0;top:0;transform-style:preserve-3d;visibility:hidden}" +
  ".jsc-page{position:absolute;top:calc(var(--jsc-h) * -.5);width:calc(var(--jsc-w) * .5);height:var(--jsc-h);overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;" +
  "background:#f3eee4;box-shadow:0 1px 0 rgba(255,255,255,.35) inset}" +
  ".jsc-page[data-side=l]{left:calc(var(--jsc-w) * -.5);transform-origin:100% 50%;border-radius:calc(var(--jsc-w) * .034) 0 0 calc(var(--jsc-w) * .034)}" +
  ".jsc-page[data-side=r]{left:0;transform-origin:0 50%;border-radius:0 calc(var(--jsc-w) * .034) calc(var(--jsc-w) * .034) 0}" +
  ".jsc-sheet{position:absolute;top:0;width:var(--jsc-w);height:var(--jsc-h);pointer-events:none}" +
  ".jsc-page[data-side=l]>.jsc-sheet{left:0}" +
  ".jsc-page[data-side=r]>.jsc-sheet{left:calc(var(--jsc-w) * -.5)}" +
  ".jsc-bg{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block}" +
  ".jsc-gutter{position:absolute;inset:0}" +
  ".jsc-page[data-side=l] .jsc-gutter{background:linear-gradient(90deg,rgba(255,255,255,0) 82%,rgba(20,12,40,.08) 93%,rgba(20,12,40,.26))}" +
  ".jsc-page[data-side=r] .jsc-gutter{background:linear-gradient(270deg,rgba(255,255,255,0) 82%,rgba(20,12,40,.08) 93%,rgba(20,12,40,.26))}" +
  ".jsc-shade{position:absolute;inset:0;background:#120a2e;opacity:var(--jsc-s,0)}" +
  ".jsc-print{position:absolute;margin:0;background:#fbfaf6;padding:3.5% 3.5% 0;box-shadow:0 .4em 1em rgba(18,10,40,.3),0 .1em .2em rgba(18,10,40,.2);font-size:calc(var(--jsc-w) * .01)}" +
  ".jsc-print img{display:block;width:100%;height:auto;max-width:none;aspect-ratio:4/5;object-fit:cover}" +
  ".jsc-print figcaption{font-family:" + HAND + ";font-weight:600;color:#2a2440;text-align:center;font-size:calc(var(--jsc-w) * .026);line-height:1;padding:.32em 0 .4em}" +
  ".jsc-print[data-tape]{padding:0;background:none}" +
  ".jsc-print[data-tape]::before{content:'';position:absolute;left:50%;top:-6%;width:46%;height:11%;transform:translateX(-50%) rotate(-3deg);background:rgba(200,186,255,.72);box-shadow:0 1px 2px rgba(0,0,0,.12)}" +
  ".jsc-print[data-tape] figcaption{position:absolute;left:0;right:0;bottom:-1.1em;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}" +
  ".jsc-note{position:absolute;font-family:" + HAND + ";font-weight:600;line-height:1.02;color:#251d45}" +
  ".jsc-note[data-style=card]{background:#f8f4ea;padding:.7em .85em .8em;box-shadow:0 .3em .9em rgba(18,10,40,.25);clip-path:polygon(0 3%,7% 0,18% 2%,31% 0,46% 2%,60% 0,74% 2%,88% 0,100% 2%,99% 100%,84% 98%,69% 100%,52% 98%,37% 100%,21% 98%,6% 100%,1% 97%)}" +
  ".jsc-note[data-style=ink]{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55),0 0 14px rgba(0,0,0,.35)}" +
  ".jsc-note b{display:block;font-weight:700;font-size:calc(var(--jsc-w) * .05);margin-bottom:.12em}" +
  ".jsc-note span{display:block;font-size:calc(var(--jsc-w) * .03)}" +
  ".jsc-bar{display:flex;justify-content:center;align-items:center;gap:clamp(12px,1.6cqi,22px);padding:clamp(12px,1.6cqi,24px) 0 clamp(18px,2.6cqi,36px);position:relative;z-index:2}" +
  ".jsc-btn{display:grid;place-items:center;width:clamp(40px,3.6cqi,48px);height:clamp(40px,3.6cqi,48px);border-radius:50%;border:0;padding:0;cursor:pointer;color:var(--primary-foreground);background:var(--primary);" +
  "box-shadow:0 4px 14px rgba(74,34,180,.25);transition:transform .2s cubic-bezier(.2,.7,.2,1),opacity .2s}" +
  ".jsc-btn:hover{transform:translateY(-2px)}" +
  ".jsc-btn:active{transform:scale(.94)}" +
  ".jsc-btn:disabled{opacity:.35;cursor:default;transform:none}" +
  ".jsc-btn svg{width:44%;height:44%}" +
  ".jsc-count{min-width:5.5em;text-align:center;font-family:var(--font-geist-mono),monospace;font-size:clamp(11px,1cqi,13px);letter-spacing:.12em;color:var(--muted-foreground)}" +
  ".jsc-btn:focus-visible{outline:2px solid var(--ring);outline-offset:3px}" +
  ".jsc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}" +
  "@media (prefers-reduced-motion:reduce){.jsc-btn{transition:none}}"

const ICON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  viewBox: "0 0 24 24",
  "aria-hidden": true,
} as const

function Sheet({ spread }: { spread: JournalSpread }) {
  return (
    <div className="jsc-sheet" style={{ background: spread.paper }}>
      {spread.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="jsc-bg"
          src={spread.image}
          alt=""
          draggable={false}
          decoding="async"
          loading="lazy"
          style={{ maxWidth: "none", objectPosition: spread.imagePosition }}
        />
      ) : null}
      {spread.prints?.map((p, k) => (
        <figure
          key={k}
          className="jsc-print"
          data-tape={p.tape ? "" : undefined}
          style={{
            left: p.x + "%",
            top: p.y + "%",
            width: p.w + "%",
            transform: "rotate(" + (p.rotate ?? 0) + "deg)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" draggable={false} decoding="async" loading="lazy" style={{ maxWidth: "none", aspectRatio: p.aspect }} />
          {p.caption ? <figcaption>{p.caption}</figcaption> : null}
        </figure>
      ))}
      {spread.notes?.map((t, k) => (
        <div
          key={k}
          className="jsc-note"
          data-style={t.style ?? "card"}
          style={{
            left: t.x + "%",
            top: t.y + "%",
            width: t.w + "%",
            transform: "rotate(" + (t.rotate ?? 0) + "deg)",
          }}
        >
          {t.title ? <b>{t.title}</b> : null}
          {t.body ? <span>{t.body}</span> : null}
        </div>
      ))}
    </div>
  )
}

export default function JournalSpreadCarousel({
  spreads,
  title,
  meta,
  height = "100svh",
  initialIndex = 0,
  autoPlay = 2600,
  onIndexChange,
  className,
}: JournalSpreadCarouselProps) {
  const n = spreads.length
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, n - 1))
  const [index, setIndex] = React.useState(start)
  const [reduced, setReduced] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const items = React.useRef<(HTMLDivElement | null)[]>([])
  const pages = React.useRef<(HTMLDivElement | null)[]>([])
  const width = React.useRef(0) // cached on resize; the frame loop never measures
  const pos = React.useRef(start)
  const target = React.useRef(start)
  const tween = React.useRef<null | {
    from: number
    to: number
    t0: number
    dur: number
    ease: (t: number) => number
  }>(null)
  const raf = React.useRef(0)
  const drag = React.useRef<null | {
    id: number
    x: number
    from: number
    lastX: number
    lastT: number
    v: number
    moved: boolean
  }>(null)
  const touched = React.useRef(false)
  const reducedRef = React.useRef(false)
  const onIndexRef = React.useRef(onIndexChange)
  React.useEffect(() => {
    onIndexRef.current = onIndexChange
  }, [onIndexChange])

  const paint = React.useCallback(() => {
    const w = width.current
    if (!w) return
    for (let i = 0; i < items.current.length; i++) {
      const el = items.current[i]
      if (!el) continue
      const q = poseFor(i - pos.current, w)
      if (q.hidden) {
        el.style.visibility = "hidden"
        continue
      }
      el.style.visibility = "visible"
      el.style.opacity = String(q.opacity)
      el.style.transform = "translate3d(" + q.x.toFixed(2) + "px,0," + q.z.toFixed(2) + "px)"
      const l = pages.current[i * 2]
      const r = pages.current[i * 2 + 1]
      if (l) {
        l.style.transform = "rotateY(" + q.left.toFixed(2) + "deg)"
        l.style.setProperty("--jsc-s", q.shadeLeft.toFixed(3))
      }
      if (r) {
        r.style.transform = "rotateY(" + q.right.toFixed(2) + "deg)"
        r.style.setProperty("--jsc-s", q.shadeRight.toFixed(3))
      }
    }
  }, [])

  const frameRef = React.useRef<(t: number) => void>(() => {})
  const frame = React.useCallback(
    (t: number) => {
      raf.current = 0
      const tw = tween.current
      if (tw) {
        const k = tw.dur > 0 ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1
        pos.current = tw.from + (tw.to - tw.from) * tw.ease(k)
        if (k >= 1) tween.current = null
      }
      paint()
      if (tween.current) raf.current = requestAnimationFrame(frameRef.current)
    },
    [paint]
  )
  React.useEffect(() => {
    frameRef.current = frame
  }, [frame])

  const kick = React.useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(frame)
  }, [frame])

  const go = React.useCallback(
    (to: number, ease = easeInOut) => {
      const next = clamp(to, 0, Math.max(0, n - 1))
      if (next !== target.current) {
        target.current = next
        setIndex(next)
        onIndexRef.current?.(next)
      }
      const dur = reducedRef.current ? 0 : durationFor(Math.abs(next - pos.current))
      tween.current = { from: pos.current, to: next, t0: performance.now(), dur, ease }
      kick()
    },
    [n, kick]
  )

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => {
      reducedRef.current = mq.matches
      setReduced(mq.matches)
    }
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  // Measure once per resize and cache it; the per-frame paint reads only the cache.
  React.useEffect(() => {
    const stage = stageRef.current
    const root = rootRef.current
    if (!stage || !root) return
    const ro = new ResizeObserver(([entry]) => {
      const { width: sw, height: sh } = entry.contentRect
      const w = spreadWidth(sw, sh)
      width.current = w
      root.style.setProperty("--jsc-w", w + "px")
      root.style.setProperty("--jsc-h", Math.round(w / spreadAspect(sw, sh)) + "px")
      paint()
    })
    ro.observe(stage)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [paint])

  React.useEffect(() => {
    if (pos.current > n - 1) go(n - 1)
    else paint()
  }, [n, go, paint])

  // Turns pages on its own until someone touches it; pauses off-screen and in a hidden tab.
  React.useEffect(() => {
    const root = rootRef.current
    if (!autoPlay || reduced || n < 2 || !root) return
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(root)
    const id = window.setInterval(() => {
      if (touched.current || !visible || document.hidden || drag.current) return
      go(target.current >= n - 1 ? 0 : target.current + 1)
    }, autoPlay)
    return () => {
      window.clearInterval(id)
      io.disconnect()
    }
  }, [autoPlay, reduced, n, go])

  const stop = () => {
    touched.current = true
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || n < 1) return
    stop()
    tween.current = null
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      from: pos.current,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const w = width.current
    if (!d || d.id !== e.pointerId || !w) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      setDragging(true)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    const dt = Math.max(1, e.timeStamp - d.lastT)
    d.v = d.v * 0.6 + (-(e.clientX - d.lastX) / (w * 0.42) / (dt / 1000)) * 0.4
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    pos.current = clamp(d.from - dx / (w * 0.42), -0.3, n - 0.7)
    kick()
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    if (d.moved) {
      go(settle(pos.current, d.v, n), easeOut)
      return
    }
    const hit = (e.target as HTMLElement).closest("[data-i]")
    const i = hit ? Number(hit.getAttribute("data-i")) : target.current
    go(i)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    }
    if (e.target !== e.currentTarget) return
    if (e.key in map) go(target.current + map[e.key])
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(n - 1)
    else return
    e.preventDefault()
    stop()
  }

  // Trackpads swipe sideways; a vertical wheel is left to scroll the page.
  const wheel = React.useRef({ acc: 0, at: 0 })
  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      const w = wheel.current
      w.acc += e.deltaX
      if (Math.abs(w.acc) < 40 || e.timeStamp - w.at < 320) return
      touched.current = true
      w.at = e.timeStamp
      go(target.current + (w.acc > 0 ? 1 : -1))
      w.acc = 0
    }
    stage.addEventListener("wheel", onWheel, { passive: true })
    return () => stage.removeEventListener("wheel", onWheel)
  }, [go])

  const current = spreads[index]
  const metaLabel = meta ?? n * 2 + " Pages"

  return (
    <div
      ref={rootRef}
      className={"jsc-root" + (className ? " " + className : "")}
      style={{ height }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={title ?? "Journal"}
      onKeyDown={onKeyDown}
    >
      <style>{CSS}</style>
      {title ? (
        <div className="jsc-head">
          <h3 className="jsc-title">{title}</h3>
          <div className="jsc-meta">{metaLabel}</div>
        </div>
      ) : (
        <div aria-hidden="true" />
      )}

      <div
        ref={stageRef}
        className="jsc-stage"
        data-drag={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="jsc-floor" aria-hidden="true" />
        <div className="jsc-view">
          <div className="jsc-scene">
            {spreads.map((s, i) => (
              <div
                key={s.id ?? i}
                ref={(el) => {
                  items.current[i] = el
                }}
                className="jsc-item"
                data-i={i}
                role="group"
                aria-roledescription="spread"
                aria-label={(s.label ?? "Spread " + (i + 1)) + ", " + (i + 1) + " of " + n}
                aria-hidden={i !== index}
              >
                {s.alt ? <span className="jsc-sr">{s.alt}</span> : null}
                {(["l", "r"] as const).map((side, k) => (
                  <div
                    key={side}
                    ref={(el) => {
                      pages.current[i * 2 + k] = el
                    }}
                    className="jsc-page"
                    data-side={side}
                  >
                    <Sheet spread={s} />
                    <div className="jsc-gutter" />
                    <div className="jsc-shade" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="jsc-bar">
        <button
          type="button"
          className="jsc-btn"
          aria-label="Previous spread"
          disabled={index === 0}
          onClick={() => {
            stop()
            go(target.current - 1)
          }}
        >
          <svg {...ICON}>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="jsc-count" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button
          type="button"
          className="jsc-btn"
          aria-label="Next spread"
          disabled={index === n - 1}
          onClick={() => {
            stop()
            go(target.current + 1)
          }}
        >
          <svg {...ICON}>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <p className="jsc-sr" aria-live="polite">
        {current ? (current.label ?? "Spread " + (index + 1)) + ", " + (index + 1) + " of " + n : ""}
      </p>
    </div>
  )
}
