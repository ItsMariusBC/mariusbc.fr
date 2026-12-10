// Construct Design · verso. Its motion is tuned by hand: leave the physics. https://www.tobiadonadon.com/projects/construct/design?block=verso

/**
 * VERSO · hero (one screen)
 *
 * One editorial portrait, cut out, standing in front of the name set as wide
 * as the page. The face turns away, then slowly round to the camera and a
 * little past it; a warm key light crosses it, a glare blooms at the edge of
 * the frame and a streak of light runs over the giant name. The pointer steers
 * the gaze. The portrait is ONE photograph (a transparent cut-out) and a depth
 * map, drawn in a small WebGL shader.
 *
 * Props
 *   brand     the giant word                                  "Verso"
 *   links     the words scattered around the portrait (label, url): the first half down the left, the rest down the right
 *   cta       the pill at the foot (label, url)
 *   portrait  the photograph, a transparent cut-out
 *   depth     its depth map: red = nearness (0.5 is the axis of the turn),
 *             green = what may move (1 the head, 0 the shoulders)
 *   accent    the green                                       "#11804a"
 *   turn      how far the face turns, in degrees each way     12
 *   pace      how fast everything runs                        1
 *   flow      false: a box of height var(--design-h, 100svh). true: 100svh in the page
 *
 * Under 700px wide the portrait stands larger under the name.
 * Everything pauses off screen and in a hidden tab.
 * Reduced motion: one finished frame (facing the camera, lit).
 * Without WebGL the photograph stands still.
 * Links: seven bare words in the weight of the name, scattered around the portrait.
 * Sound: one soft sine note per button, rising from the first button to the last: quiet when the
 * mouse comes onto it, fuller on the click. The Son switch, top right, mutes it.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

type Item = { label: string; url: string; target?: string };
type Props = {
  brand?: string;
  links?: Item[];
  cta?: Item;
  portrait?: string;
  depth?: string;
  accent?: string;
  turn?: number;
  pace?: number;
  flow?: boolean;
};

const DIR = "/design/websites/verso/";
const VERT = "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
/* F = the photograph (premultiplied). D.r = nearness around 0.5 (the axis of the turn), D.g = 1 on the head, 0 on the
   shoulders. Outside the cut-out there is nothing to work out. The frame fades out at both sides. The head tilts a little about the base of the neck, every pixel is pulled sideways by its depth times the
   angle (two passes, so the pull uses the depth of where it lands), and the slopes are lit by a light that travels. */
const FRAG = `precision mediump float;
varying vec2 uv;uniform sampler2D F,D;uniform float ang,pit,key,lx;
const float A=.7665;
void main(){
  float pin=texture2D(D,uv).g;
  vec2 pv=vec2(.5,.7);
  float ro=-ang*.022*pin;
  vec2 r=(uv-pv)*vec2(A,1.);
  r=vec2(r.x*cos(ro)-r.y*sin(ro),r.x*sin(ro)+r.y*cos(ro));
  vec2 p=pv+r/vec2(A,1.);
  float d0=texture2D(D,p).r-.5;
  vec2 q=p+vec2(d0*ang*.076,d0*pit*.03);
  float d1=texture2D(D,q).r-.5;
  float dm=mix(d0,d1,.6);
  q=p+vec2(dm*ang*.076,dm*pit*.03);
  vec4 c=texture2D(F,q);
  if(c.a==0.){gl_FragColor=vec4(0.);return;}
  float e=.012;
  float dl=texture2D(D,q-vec2(e,0.)).r,dr=texture2D(D,q+vec2(e,0.)).r;
  float du=texture2D(D,q-vec2(0.,e)).r,dd=texture2D(D,q+vec2(0.,e)).r;
  vec3 n=normalize(vec3((dl-dr)*7.,(du-dd)*5.4,1.));
  float dif=max(dot(n,normalize(vec3(lx,-.45,.75))),0.);
  float lit=1.+(dr-dl)*ang*1.5;
  float hi=pow(dif,6.)*key;
  float band=exp(-pow((q.x+dm*.12-(.5+lx*.42))/.12,2.))*key;
  float rim=c.a*(1.-texture2D(F,q+vec2(sign(lx)*.004,-.001)).a);
  vec3 warm=vec3(.74,1.,.46);
  vec3 rgb=c.rgb*lit*(.84+.16*key)+c.rgb*warm*(hi*.8+band*.2)+c.a*warm*rim*key*.22;
  gl_FragColor=vec4(rgb,c.a)*clamp((uv.x-.01)/.16,0.,1.)*clamp((.99-uv.x)/.16,0.,1.);
}`;

/* the name as outlines of Inter Tight 800, one path per letter: it draws before the font has loaded */
const LOGO = { w: 742.3, h: 153.0, d: [
  "M0 2H44.6L82.4 94.2H84.1L122 2H166.7V151H131.4V59.4H130.4L94.4 150H72L36.3 59.1H35.1V151H0Z",
  "M208.4 151H169.7L220.1 2H267.9L318.2 151H279.6L244.6 39.5H243.4ZM203.4 92.3H284.3V119.7H203.4Z",
  "M321.4 151V2H382.8Q399.6 2 411.8 8Q424 14.1 430.6 25.2Q437.3 36.4 437.3 51.6Q437.3 67.1 430.5 77.9Q423.8 88.7 411.3 94.3Q398.8 100 381.8 100H342.9V71.6H375.1Q383.2 71.6 388.7 69.5Q394.3 67.4 397.1 62.9Q400 58.5 400 51.6Q400 44.7 397.1 40.1Q394.3 35.6 388.7 33.3Q383.2 31.1 375 31.1H357.3V151ZM403 151 366.7 82.9H405.2L442.4 151Z",
  "M480 2V151H444.1V2Z",
  "M579.7 2H615.6V98Q615.6 114.7 607.7 127Q599.8 139.4 585.6 146.2Q571.4 153 552.6 153Q533.7 153 519.6 146.2Q505.4 139.4 497.5 127Q489.6 114.7 489.6 98V2H525.5V95Q525.5 102.8 529 108.8Q532.4 114.8 538.5 118.2Q544.6 121.6 552.6 121.6Q560.6 121.6 566.7 118.2Q572.8 114.8 576.3 108.8Q579.7 102.8 579.7 95Z",
  "M683.2 153Q664.5 153 650.6 147.3Q636.7 141.7 628.9 130.2Q621.2 118.8 621 101.4H655.4Q655.9 108.5 659.3 113.3Q662.8 118.2 668.7 120.7Q674.7 123.2 682.7 123.2Q690 123.2 695.1 121.2Q700.3 119.2 703.1 115.7Q705.9 112.2 705.9 107.6Q705.9 103.4 703.3 100.5Q700.7 97.5 695.4 95.2Q690.2 93 682 91.2L666.3 87.6Q647.1 83.2 636 73.2Q624.9 63.3 624.9 46.2Q624.9 32.4 632.4 22Q639.9 11.6 653 5.8Q666.2 0 683.2 0Q700.5 0 713.3 5.8Q726.1 11.7 733.1 22.2Q740.1 32.8 740.3 46.7H705.7Q705.1 38.7 699.3 34.2Q693.6 29.8 683.1 29.8Q676.1 29.8 671.4 31.6Q666.8 33.4 664.4 36.6Q662.1 39.8 662.1 43.8Q662.1 48.2 664.7 51.3Q667.3 54.4 672.2 56.5Q677.2 58.6 683.9 60.1L696.6 63Q707.6 65.4 716.1 69.4Q724.6 73.4 730.4 78.9Q736.3 84.4 739.3 91.6Q742.3 98.8 742.3 107.7Q742.3 121.9 735.2 132.1Q728.2 142.2 715 147.6Q701.8 153 683.2 153Z",
] };

/* ---- sound: soft sine notes, one per button, rising from the first button to the last ---- */
/* button n's note: a minor pentatonic scale up from A3 (A C D E G, then the next octave) */
const pitch = (n: number) => 220 * 2 ** (Math.floor(n / 5) + [0, 3, 5, 7, 10][n % 5] / 12);
const MUTE_KEY = "sound:muted";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const isMuted = () => localStorage.getItem(MUTE_KEY) === "1";
const setMuted = (v: boolean) => { localStorage.setItem(MUTE_KEY, v ? "1" : "0"); listeners.forEach((l) => l()); };
let ac: AudioContext | null = null;
/* nothing sounds before the first click or key on the page: the browser allows no sound until then */
function note(freq: number, gain: number, dur: number, delay = 0) {
  if (isMuted() || (!ac && !navigator.userActivation?.hasBeenActive)) return;
  ac ??= new AudioContext();
  if (ac.state === "suspended") void ac.resume();
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
/* the mouse coming onto button n: its note, quiet and short. The click: the same note, fuller, with its fifth just after */
const hover = (n: number) => (e: ReactPointerEvent) => { if (e.pointerType === "mouse") note(pitch(n), 0.05, 0.4); };
const click = (n: number) => () => { note(pitch(n), 0.09, 0.8); note(pitch(n) * 1.5, 0.04, 0.8, 0.07); };

/* a link opens where the admin says (the menu item's "Cible") */
const out = ({ target }: Item) => (target === "_blank" ? { target, rel: "noopener noreferrer" } : {});

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Where her face is, t seconds into the loop: 1 = to the camera, -1 = turned away. One loop is 6.4 s. */
const LOOP = 6.4;
function pose(t: number) {
  const x = ((t % LOOP) + LOOP) % LOOP;
  if (x < 1.1) return 1;
  if (x < 2.7) return 1 - 2 * easeIO((x - 1.1) / 1.6);
  if (x < 3.0) return -1;
  if (x < 5.7) return -1 + 2.08 * easeIO((x - 3.0) / 2.7);
  return 1.08 - 0.08 * easeIO((x - 5.7) / 0.7);
}
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function Verso({
  brand = "Verso",
  portrait = DIR + "me-portrait.webp",
  depth = DIR + "me-depth.webp",
  accent = "#11804a",
  turn = 12,
  pace = 1,
  flow = false,
  links = [],
  cta,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState(false);
  const [flat, setFlat] = useState(false); // no WebGL: the plain photograph instead
  const [ripe, setRipe] = useState(false); // the loader stays long enough for the name to come in
  useEffect(() => { const t = setTimeout(() => setRipe(true), 1300); return () => clearTimeout(t); }, []);
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  const live = useRef({ turn, pace, flow });
  // eslint-disable-next-line react-hooks/refs
  live.current = { turn, pace, flow };

  /* ---- the loop: the turn and the light ---- */
  useEffect(() => {
    const el = root.current, sc = scroller.current, canvas = cv.current;
    if (!el || !sc || !canvas) return;
    const hero = el.querySelector<HTMLElement>(".vrs-hero")!;
    const [leak, streak, glare] = [".vrs-leak", ".vrs-streak", ".vrs-glare"].map((q) => hero.querySelector<HTMLElement>(q)!);
    /* a value is written only when it has changed, and only on the layers that use it */
    const last: Record<string, string> = {};
    const put = (name: string, v: string, ...on: HTMLElement[]) => { if (last[name] !== v) { last[name] = v; for (const n of on) n.style.setProperty(name, v); } };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dead = false;

    /* the photograph in WebGL */
    let ctx: WebGLRenderingContext | null = null;
    const U: Record<string, WebGLUniformLocation | null> = {};
    const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.crossOrigin = "anonymous"; im.src = src; im.decode().then(() => res(im), rej); });
    Promise.all([load(portrait), load(depth)]).then(([f, d]) => {
      if (dead) return;
      full = { w: Math.round(f.naturalWidth * Math.min(1, 1100 / f.naturalWidth)), h: f.naturalHeight / f.naturalWidth };
      const g = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!g) return setFlat(true);
      const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s; };
      const pr = g.createProgram()!;
      g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr);
      if (!g.getProgramParameter(pr, g.LINK_STATUS)) return setFlat(true);
      g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(pr, "p");
      g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      [f, d].forEach((im, unit) => {
        g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 0 ? 1 : 0);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      });
      g.uniform1i(g.getUniformLocation(pr, "F"), 0); g.uniform1i(g.getUniformLocation(pr, "D"), 1);
      for (const n of ["ang", "pit", "key", "lx"]) U[n] = g.getUniformLocation(pr, n);
      ctx = g;
      fit();
      /* the page opens once the first frames are on screen: the shader's first run is not part of the opening */
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!dead) setGl(true); }));
      kick();
    }).catch(() => setFlat(true));

    /* the canvas holds as many pixels as the screen shows of it, and never more than the photograph has */
    let full = { w: 0, h: 0 }, shown = 0;
    const fit = () => {
      if (!ctx) return;
      const w = Math.max(1, Math.min(full.w, shown || full.w));
      if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * full.h); ctx.viewport(0, 0, canvas.width, canvas.height); }
      draw();
    };
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(Math.max(e.devicePixelContentBoxSize?.[0].inlineSize ?? 0, e.contentBoxSize[0].inlineSize * devicePixelRatio));
      if (w !== shown) { shown = w; fit(); }
    });
    try { ro.observe(canvas, { box: "device-pixel-content-box" }); } catch { ro.observe(canvas); }

    /* where the page is */
    const top = () => (live.current.flow ? Math.max(0, -el.getBoundingClientRect().top) : sc.scrollTop);

    /* her turn */
    const ptr = { x: 0, y: 0, on: false, at: -1e9 };
    let T = 0, ang = 0.2, pit = 0, steer = 0, key = 1, lxv = 0.5, was = 0.2, round = 0;
    const draw = () => {
      const still = reduced.matches;
      const a = still ? 1 : ang;
      key = still ? 1 : 0.16 + 0.84 * smooth(-0.4, 0.95, a);
      lxv = -0.85 + 1.4 * smooth(-1, 1, a);
      if (ctx) {
        ctx.uniform1f(U.ang, a * (live.current.turn / 9)); ctx.uniform1f(U.pit, still ? 0 : pit); ctx.uniform1f(U.key, key); ctx.uniform1f(U.lx, lxv);
        ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);
      }
      put("--key", key.toFixed(3), leak, glare);
      /* the streak on the name runs once, as she comes round */
      round += ((a > was + 0.0004 ? 1 : a < was - 0.0004 ? 0 : round) - round) * 0.12; was = a;
      const so = still ? "0" : round.toFixed(3);
      if (+so) put("--sw", smooth(-0.75, 1.02, a).toFixed(3), streak); // the streak is not moved while it cannot be seen
      put("--so", so, streak);
    };

    let raf = 0, prev = 0, seen = true;
    const frame = (dt: number, now: number) => {
      const L = live.current, s = (dt / 1000) * Math.max(0.25, L.pace);
      const y = top(), h = hero.offsetHeight || 1;
      const heroSeen = y < h;
      if (heroSeen) {
        T += s;
        const want = now - ptr.at < 6000 && ptr.on ? 1 : 0;
        steer += (want - steer) * Math.min(1, s * 3.2);
        const auto = pose(T) + Math.sin(T * 1.3) * 0.03;
        const target = auto + (Math.max(-1.05, Math.min(1.05, -ptr.x * 1.25)) - auto) * steer;
        ang += (target - ang) * Math.min(1, s * 5.5);
        pit += ((Math.sin(T * 0.8) * 0.35 + ptr.y * steer * 0.9) - pit) * Math.min(1, s * 4);
        draw();
        put("--sc", Math.min(1, y / h).toFixed(3), hero);
      }
    };
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - (prev || now));
      prev = now;
      frame(dt, now);
      if (seen && !document.hidden && !reduced.matches) raf = requestAnimationFrame(loop);
      else prev = 0;
    };
    const kick = () => { if (!raf && seen && !document.hidden && !reduced.matches) raf = requestAnimationFrame(loop); else if (reduced.matches) draw(); };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.y = ((e.clientY - r.top) / r.height) * 2 - 1; ptr.on = true; ptr.at = performance.now();
    };
    const leave = () => { ptr.on = false; };
    hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave);

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
    io.observe(el);
    document.addEventListener("visibilitychange", kick);
    reduced.addEventListener?.("change", kick);
    kick();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", kick);
      reduced.removeEventListener?.("change", kick);
      hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave);
      ctx?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [portrait, depth, flow]);

  const word = brand.toUpperCase();

  return (
    <div ref={root} className={`vrs-root${flow ? " vrs-flow" : ""}`} style={{ "--vrs-red": accent } as CSSProperties}>
      <style>{css}</style>
      <div className="vrs-load" data-done={ripe && (gl || flat) ? "" : undefined} aria-hidden>
        <div>{[0, 1].map((n) => <svg key={n} viewBox={`0 0 ${LOGO.w} ${LOGO.h}`}><path d={LOGO.d.join("")} /></svg>)}</div>
      </div>
      <i className="vrs-veil" aria-hidden />
      <div ref={scroller} className="vrs-scroll" data-design-scroll>
        {/* ---------------------------------------------------------------- hero */}
        <section className="vrs-hero" aria-label={brand}>
          <div className="vrs-bg" aria-hidden />
          <div className="vrs-leak" aria-hidden />
          <div className="vrs-grain" aria-hidden />
          <div className="vrs-word" aria-hidden>{word}</div>
          <div className="vrs-streak" aria-hidden><i><b>{word}</b></i></div>
          <div className="vrs-rules" aria-hidden><i /><i /><i /><i /><i /></div>
          <div className="vrs-fig">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portrait} crossOrigin="anonymous" alt="A man in green light, facing the camera" className="vrs-still" data-on={flat ? "" : undefined} />
            <noscript><style>{".vrs-still{opacity:1}.vrs-load,.vrs-veil,.vrs-plug{display:none}.vrs-scroll{clip-path:none!important}"}</style></noscript>
            <canvas ref={cv} className="vrs-cv" data-on={gl ? "" : undefined} aria-hidden />
          </div>
          <div className="vrs-glare" aria-hidden />
          <div className="vrs-shade" aria-hidden />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <svg key={i} className={`vrs-spark vrs-spark${i}`} viewBox="0 0 12 12" aria-hidden><path d="M6 0l1.1 4.9L12 6 7.1 7.1 6 12 4.9 7.1 0 6l4.9-1.1z" /></svg>
          ))}
          <button type="button" role="switch" aria-checked={!muted} className="vrs-mute" onClick={() => { if (muted) setMuted(false); note(muted ? 329.63 : 440, 0.07, 0.5); note(muted ? 440 : 329.63, 0.07, 0.6, 0.09); if (!muted) setMuted(true); }}>
            Son<i aria-hidden />
          </button>
          <nav aria-label="Liens">
            {links.map((l, n) => {
              /* the first half down the left, the rest down the right; on each side every other word steps in */
              const half = Math.ceil(links.length / 2), right = n >= half, i = right ? n - half : n, k = right ? links.length - half : half;
              const step = k > 1 ? Math.min(16, 36 / (k - 1)) : 0;
              return (
                <a key={n} className={`vrs-link vrs-link-${right ? "r" : "l"}${i % 2 ? " vrs-link-in" : ""}`} style={{ "--t": `${(right ? 52 : 56) + step * (i - (k - 1) / 2)}%`, "--row": k - 1 - i } as CSSProperties}
                  href={l.url} onPointerEnter={hover(n)} onClick={click(n)} {...out(l)}>
                  {l.label}
                </a>
              );
            })}
            {cta && (
              <a className="vrs-cta" href={cta.url} onPointerEnter={hover(links.length)} onClick={click(links.length)} {...out(cta)}>
                {cta.label}
                <span aria-hidden><svg viewBox="0 0 14 14"><path d="M3 11L11 3M5 3h6v6" /></svg></span>
              </a>
            )}
          </nav>
        </section>
      </div>
      <i className="vrs-plug" aria-hidden />
    </div>
  );
}

/* Every length is written in "u": one pixel of the 1440-wide design (and, under 700px, one pixel of a 390-wide
   phone), so the whole page scales with its container. `12u` below becomes calc(12*var(--u)). */
const css = `
.vrs-root{container-type:inline-size;width:100%;height:var(--design-h,100svh);min-height:640px;position:relative;overflow:hidden;isolation:isolate;background:var(--vrs-red);color:#fff;font-family:"Inter Tight","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.vrs-root,.vrs-root *,.vrs-root *::before,.vrs-root *::after{box-sizing:border-box}
:where(.vrs-root) :is(img,canvas,svg){display:block;max-width:none}
:where(.vrs-root) :is(section,nav){margin:0;padding:0}
:where(.vrs-root) a{color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}
.vrs-root :is(a,button):focus-visible{outline:2u solid currentColor;outline-offset:3u}
.vrs-scroll{--u:.06944cqi;font-size:15u;line-height:1.21;position:absolute;inset:0;overflow-x:hidden;overflow-y:var(--design-scroll,auto);overscroll-behavior:var(--design-overscroll,contain);scrollbar-width:none}
.vrs-scroll::-webkit-scrollbar{display:none}
.vrs-scroll>.vrs-hero{height:100%;min-height:640px}
.vrs-flow.vrs-root{height:auto;overflow:visible}
.vrs-flow .vrs-scroll{position:static;overflow:visible}
.vrs-flow .vrs-scroll>.vrs-hero{height:100svh}

/* ---------- hero ---------- */
.vrs-hero{position:relative;overflow:hidden;background:var(--vrs-red);--key:1;--sw:1;--so:0;--sc:0}
.vrs-bg{position:absolute;inset:0;isolation:isolate;background:
  linear-gradient(90deg,rgba(0,50,23,.34) 0%,transparent 16%,transparent 78%,rgba(0,61,29,.3) 90%,rgba(0,33,16,.18) 100%),
  radial-gradient(120% 95% at 50% 34%,color-mix(in srgb,var(--vrs-red) 78%,#b2ff6b) 0%,var(--vrs-red) 46%,color-mix(in srgb,var(--vrs-red) 72%,#00260f) 100%)}
.vrs-bg::after{content:"";position:absolute;inset:0;opacity:.5;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.vrs-leak{position:absolute;inset:-10% -10% -10% -10%;opacity:calc(.25 + var(--key)*.75);transform:translate3d(calc((var(--key) - .6)*40u),0,0)}
/* the blur sits on a layer inside the one that moves: it is worked out once, not on every frame */
.vrs-leak::before{content:"";position:absolute;inset:0;
  background:linear-gradient(118deg,transparent 0 8%,rgba(196,255,128,.2) 14%,transparent 21%,transparent 25%,rgba(170,255,96,.13) 30%,transparent 37%),linear-gradient(64deg,transparent 0 70%,rgba(150,255,80,.14) 78%,transparent 86%);filter:blur(14u)}
.vrs-word,.vrs-streak{position:absolute;left:0;right:0;top:22u;height:.8em;text-align:center;font-weight:800;font-size:319u;line-height:.8;letter-spacing:-.035em;text-indent:-.035em;white-space:nowrap;transform:translate3d(0,calc(var(--sc)*-70u),0);user-select:none;pointer-events:none}
.vrs-word{color:transparent;background:rgba(160,255,96,.42);-webkit-background-clip:text;background-clip:text}
/* the streak: the name again in light, seen through a soft-edged window. The window slides one way and the name the
   other, so the letters stay put and nothing is painted again */
.vrs-streak i{position:absolute;inset:0 auto 0 0;width:60%;font-style:normal;opacity:var(--so);transform:translate3d(calc(var(--sw)*173.333% - 53.333%),0,0);will-change:transform,opacity;
  -webkit-mask-image:linear-gradient(100deg,transparent 0 34%,#000 50%,transparent 66% 100%);mask-image:linear-gradient(100deg,transparent 0 34%,#000 50%,transparent 66% 100%)}
.vrs-streak b{position:absolute;left:0;top:0;width:166.667%;font:inherit;letter-spacing:inherit;color:rgba(232,255,196,.85);transform:translate3d(calc(32% - var(--sw)*104%),0,0);will-change:transform}
.vrs-rules{position:absolute;inset:0;pointer-events:none}
.vrs-rules i{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.1)}
.vrs-rules i:nth-child(1){left:140u}.vrs-rules i:nth-child(2){left:430u}.vrs-rules i:nth-child(3){left:720u}.vrs-rules i:nth-child(4){left:1010u}.vrs-rules i:nth-child(5){left:1300u}
.vrs-fig{position:absolute;left:51%;bottom:0;height:93%;aspect-ratio:1024/1336;transform:translate3d(-50%,calc(var(--sc)*9%),0)}
.vrs-still,.vrs-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.vrs-still{-webkit-mask-image:linear-gradient(90deg,transparent 1%,#000 17%,#000 83%,transparent 99%);mask-image:linear-gradient(90deg,transparent 1%,#000 17%,#000 83%,transparent 99%)}
.vrs-grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.6;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
/* the loader: the name over a dark veil. The page lies on the veil, clipped to a dot in the middle, and opens from there.
   The dot is left so that the page is drawn once while the loader runs, not at the moment it opens; a plug hides it */
.vrs-load{position:fixed;inset:0;z-index:60;display:grid;place-items:center;overflow:hidden;transition:visibility 0s 1.1s}
.vrs-veil{position:fixed;inset:0;background:#0a3521;transition:visibility 0s 1.1s}
.vrs-root>.vrs-scroll{clip-path:inset(calc(50% - 1px) round 90px);transition:clip-path .95s cubic-bezier(.7,0,.2,1)}
.vrs-load[data-done]~.vrs-scroll{clip-path:inset(0 round 0px)}
.vrs-load[data-done]+.vrs-veil{visibility:hidden}
.vrs-plug{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#0a3521}
.vrs-load[data-done]~.vrs-plug{display:none}
.vrs-load div{position:relative;width:min(46vw,420px);transition:opacity .35s ease .6s}
.vrs-load svg{display:block;fill:rgba(244,255,230,.2)}
.vrs-load svg+svg{position:absolute;inset:0;fill:#f4ffe6;clip-path:inset(100% 0 0 0);animation:vrs-fill 1.05s cubic-bezier(.6,0,.3,1) .1s forwards}
.vrs-load[data-done]{visibility:hidden;pointer-events:none}
.vrs-load[data-done] div{opacity:0}
@keyframes vrs-fill{to{clip-path:inset(0)}}
.vrs-still,.vrs-cv{opacity:0;transition:opacity .35s ease}
.vrs-still[data-on],.vrs-cv[data-on]{opacity:1}
.vrs-glare{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;will-change:opacity;opacity:calc(.12 + var(--key)*.88);
  background:radial-gradient(46% 62% at -4% 16%,rgba(232,255,196,.9) 0%,rgba(170,255,90,.42) 30%,rgba(120,255,40,0) 70%),radial-gradient(30% 36% at 33% 30%,rgba(190,255,130,.22),rgba(160,255,90,0) 70%)}
.vrs-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,22,10,0) 62%,rgba(0,33,16,.34) 100%),rgba(0,11,5,calc(var(--sc)*.4))}
.vrs-spark{position:absolute;width:10u;height:10u;fill:#b3ff7a;margin:-5u 0 0 -5u;animation:vrs-twinkle 3.6s ease-in-out infinite}
.vrs-spark0{left:140u;top:27%}.vrs-spark1{left:430u;top:14.5%;animation-delay:-1.1s}.vrs-spark2{left:1010u;top:14.5%;animation-delay:-2.3s}
.vrs-spark3{left:1300u;top:27%;animation-delay:-.6s}.vrs-spark4{left:140u;top:47%;animation-delay:-2.9s}.vrs-spark5{left:1010u;top:47%;animation-delay:-1.7s}
@keyframes vrs-twinkle{0%,100%{transform:scale(.55) rotate(0deg);opacity:.45}50%{transform:scale(1.25) rotate(45deg);opacity:1}}

/* ---------- the sound switch, in the top right corner: a small pill of the same frosted glass as the call below ---------- */
.vrs-mute{position:absolute;top:20u;right:20u;z-index:3;display:flex;align-items:center;gap:10u;height:36u;padding:0 9u 0 15u;margin:0;border-radius:99u;cursor:pointer;appearance:none;-webkit-appearance:none;-webkit-tap-highlight-color:transparent;
  font:inherit;font-weight:800;font-size:11u;line-height:1;letter-spacing:.06em;text-transform:uppercase;color:#f4ffe6;background:rgba(232,255,206,.14);border:1px solid rgba(232,255,206,.3);
  -webkit-backdrop-filter:blur(16u) saturate(1.3);backdrop-filter:blur(16u) saturate(1.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.22);transition:background-color .45s ease,border-color .45s ease,color .45s ease}
.vrs-mute:hover{background:rgba(232,255,206,.24);border-color:rgba(232,255,206,.5)}
.vrs-mute i{position:relative;width:32u;height:18u;border-radius:99u;background:rgba(232,255,206,.26);transition:background-color .45s ease}
.vrs-mute i::after{content:"";position:absolute;top:3u;left:3u;width:12u;height:12u;border-radius:50%;background:#f4ffe6;transform:translateX(14u);transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s ease}
.vrs-mute[aria-checked="false"]{color:rgba(244,255,230,.6)}
.vrs-mute[aria-checked="false"] i{background:rgba(0,33,16,.3)}
.vrs-mute[aria-checked="false"] i::after{transform:none;opacity:.6}
.vrs-mute[aria-checked="false"] i{opacity:.35}

/* ---------- the links: bare words in the weight of the name, scattered down both sides; the call to work together at the foot ---------- */
.vrs-link{position:absolute;z-index:2;padding:8u;margin:-8u;font-weight:800;font-size:26u;line-height:1;letter-spacing:-.02em;text-transform:uppercase;white-space:nowrap;color:rgba(255,255,255,.6);transition:color .25s}
.vrs-link:hover{color:#fff}
.vrs-link{top:var(--t)}
.vrs-link-l{left:140u}.vrs-link-l.vrs-link-in{left:228u}
.vrs-link-r{left:1010u}.vrs-link-r.vrs-link-in{left:auto;right:140u}
/* the call to work together: a pill of frosted, warm glass with a slow breathing glow */
.vrs-cta{position:absolute;left:50%;bottom:40u;z-index:2;transform:translateX(-50%);display:flex;align-items:center;gap:16u;height:58u;padding:0 10u 0 30u;border-radius:99u;white-space:nowrap;
  font-weight:800;font-size:15u;letter-spacing:.01em;text-transform:uppercase;color:#f4ffe6;background:rgba(232,255,206,.14);border:1px solid rgba(232,255,206,.3);
  -webkit-backdrop-filter:blur(16u) saturate(1.3);backdrop-filter:blur(16u) saturate(1.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.22);
  transition:background-color .45s ease,border-color .45s ease,transform .45s cubic-bezier(.2,.8,.2,1)}
/* the glow breathes between two shadows drawn once, one fading into the other */
.vrs-cta::before,.vrs-cta::after{content:"";position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;box-shadow:0 12u 44u rgba(150,255,80,.16);animation:vrs-breathe 4.8s ease-in-out infinite}
.vrs-cta::after{box-shadow:0 12u 60u rgba(170,255,100,.38);animation-delay:-2.4s}
.vrs-cta:hover{background:rgba(232,255,206,.24);border-color:rgba(232,255,206,.5);transform:translateX(-50%) translateY(-2u)}
.vrs-cta span{display:grid;place-items:center;width:38u;height:38u;border-radius:50%;background:#f4ffe6;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.vrs-cta svg{width:13u;height:13u;stroke:#0a4a28;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.vrs-cta:hover span{transform:rotate(45deg)}
@keyframes vrs-breathe{0%,100%{opacity:1}50%{opacity:0}}

/* ---------- the phone: the portrait larger under the name ---------- */
@container (max-width:700px){
  .vrs-scroll{--u:.2564cqi}
  .vrs-rules i:nth-child(1){left:20u}.vrs-rules i:nth-child(2){left:136.6u}.vrs-rules i:nth-child(3){left:195u}.vrs-rules i:nth-child(4){left:253.3u}.vrs-rules i:nth-child(5){left:370u}
  .vrs-word,.vrs-streak{font-size:98u;top:94u}
  .vrs-fig{left:55%;height:81%}
  .vrs-shade{background:linear-gradient(180deg,rgba(0,33,16,0) 50%,rgba(0,38,18,.72) 84%,rgba(0,38,18,.82) 100%),rgba(0,11,5,calc(var(--sc)*.4))}
  .vrs-mute{top:14u;right:14u}
  .vrs-link{font-size:19u;padding:12u 8u;margin:-12u -8u;top:auto}
  .vrs-link{bottom:calc(var(--row)*46u + 114u)}
  .vrs-link-l{left:20u}.vrs-link-l.vrs-link-in{left:52u}
  .vrs-link-r{left:auto;right:20u}.vrs-link-r.vrs-link-in{right:48u}
  .vrs-cta{bottom:30u}
  .vrs-spark0{left:20u;top:13%}.vrs-spark1{left:136.6u;top:13%}.vrs-spark2{left:253.3u;top:13%}.vrs-spark3{left:370u;top:13%}.vrs-spark4{left:20u;top:31%}.vrs-spark5{left:370u;top:31%}
}
@media (prefers-reduced-motion:reduce){
  .vrs-load svg+svg{clip-path:none;animation:none}
  .vrs-spark,.vrs-cta::before{animation:none!important}
  .vrs-cta::before{box-shadow:0 12u 44u rgba(150,255,80,.22)}
  .vrs-cta::after{display:none}
  .vrs-root *{transition-duration:.01ms!important}
}
`.replace(/(-?\d*\.?\d+)u\b/g, "calc($1*var(--u))");
