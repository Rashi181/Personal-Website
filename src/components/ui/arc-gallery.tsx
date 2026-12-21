import { useEffect, useRef, type ReactNode } from "react";

export type ArcItem = {
  image: string;
  art?: (ctx: CanvasRenderingContext2D, time: number) => void;
  title: string;
  caption?: string;
  /** Small accent line drawn under the caption (e.g. the GitHub path). */
  stack?: string;
  link?: string;
  href?: string;
};

type Props = {
  items: ArcItem[];
  curve?: number;
  split?: number;
  ratio?: number;
  parallax?: number;
  accent?: string;
  ink?: string;
  titleWeight?: number;
  captionWeight?: number;
  stackColor?: string;
  titleFamily?: string;
  linkColor?: string;
  cursor?: ReactNode;
  children?: ReactNode;
  className?: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
uniform float uArt;
in vec2 vUv;
in float vBack;
out vec4 o;
vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= mix(1.38, 1.0, uArt);
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5 * (1.0 - uArt), 0.0);
}
void main() {
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);
  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));
  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  vec3 photo = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);
  vec4 col = vec4(photo, 1.0) * inside + text * (1.0 - inside);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`;

/**
 * WebGL carousel (finite: stops at the first and last panel) that swells when it moves (arc-gallery by reacthive). Changes from the original:
 * vertical wheel scrolls the page (only horizontal wheel, drag and swipe move the strip), clicks open in a new tab,
 * an optional `link` line is drawn under each caption, and the canvas keeps its buffer so html2canvas can snapshot it.
 */
export function ArcGallery({ items, curve = 1, split = 1, parallax = 1, ratio = 1.48, accent = "#9db4ff", ink = "rgba(255,255,255,0.7)", titleWeight = 500, captionWeight = 400, titleFamily, stackColor = "#f5b25a", linkColor = "#ff6b3d", cursor, children, className = "" }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ curve, split, parallax });
  useEffect(() => {
    settings.current = { curve, split, parallax };
  });

  useEffect(() => {
    const pane = panel.current!;
    const el = canvas.current!;
    const dot = pane.querySelector<HTMLDivElement>("[data-cursor]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = el.getContext("webgl2", { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!gl) { pane.classList.add("ag__pane--fallback"); return; }
    pane.classList.remove("ag__pane--fallback");
    const anchors = Array.from(pane.querySelectorAll<HTMLAnchorElement>(".ag__hit"));
    const n = items.length;

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("ArcGallery shader:", gl.getShaderInfoLog(s));
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    const SX = 48;
    const SY = 6;
    const verts: number[] = [];
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
    const idx: number[] = [];
    for (let j = 0; j < SY; j++)
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i;
        idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1);
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = { art: u("uArt"), view: u("uView"), center: u("uCenter"), size: u("uSize"), bend: u("uBend"), dist: u("uDist"), split: u("uSplit"), reveal: u("uReveal"), text: u("uText"), photo: u("uPhoto"), img: u("uImg"), radius: u("uRadius"), aspect: u("uPhotoAspect"), par: u("uPar") };

    const pictures = items.map((it) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = it.image;
      return img;
    });
    const artCanvas = document.createElement("canvas");
    artCanvas.width = 600; artCanvas.height = 400;
    const artContext = artCanvas.getContext("2d")!;
    const lastArt = items.map(() => -Infinity);
    const textures = items.map(() => gl.createTexture()!);
    const photos = items.map(() => gl.createTexture()!);
    let disposed = false;
    const upload = (i: number) => {
      const img = pictures[i];
      if (disposed || items[i].art || !img.complete || !img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, photos[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const family = getComputedStyle(pane).fontFamily;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let size = { w: 0, h: 0, img: 0, top: 0, name: 0, cap: 0, wrap: 0 };
    let gap = 0;

    const paint = (i: number) => {
      if (disposed) return;
      const it = items[i];
      const cw = Math.round(size.w * dpr);
      const ch = Math.round(size.h * dpr);
      if (!cw || !ch) return;
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const g = c.getContext("2d")!;
      g.font = `${titleWeight} ${size.name * dpr}px ${titleFamily ?? family}`;
      g.fillStyle = accent;
      g.textBaseline = "top";
      g.fillText(it.title, 0, 0);
      const top = size.top * dpr;
      const ih = size.img * dpr;
      const fsz = size.cap * dpr;
      let y = top + ih + fsz * 1.1;
      const para = (text: string, color: string, weight: number) => {
        g.font = `${weight} ${fsz}px ${family}`;
        g.fillStyle = color;
        let line = "";
        for (const word of text.split(" ")) {
          const test = line ? `${line} ${word}` : word;
          if (g.measureText(test).width > size.wrap * dpr && line) {
            g.fillText(line, 0, y);
            line = word;
            y += fsz * 1.4;
          } else line = test;
        }
        if (line) g.fillText(line, 0, y);
      };
      if (it.caption) para(it.caption, ink, captionWeight);
      if (it.stack) {
        y += fsz * 1.95;
        para(it.stack, stackColor, 700);
      }
      if (it.link) {
        g.font = `700 ${fsz}px ${family}`;
        g.fillStyle = linkColor;
        g.fillText(it.link, 0, y + fsz * 1.9);
      }
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const paintAll = () => items.forEach((_, i) => paint(i));

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      const phone = W < 640;
      const upright = !phone && W < 1024 && H > W;
      const w = phone ? Math.min(W * 0.8, 380) : upright ? Math.min(W * 0.64, 560) : Math.min(W * 0.36, 600, (H * 0.8) / (0.065 * 1.6 + 1 / ratio + 0.046 * 14.65));
      const name = Math.max(w * 0.065, 22);
      const cap = Math.max(w * 0.046, 16.5);
      const wrap = phone ? w * 0.92 : w * 0.9;
      const top = name * 1.6;
      const img = w / ratio;
      size = { w, h: top + img + cap * (1.1 + 1.35 * 9 + 1.4), img, top, name, cap, wrap };
      gap = phone ? 26 : upright ? 32 : 48;
      paintAll();
    };

    let raf = 0;
    let then = performance.now();
    let started = false;
    const pos = { x: 0, v: 0 };
    const bend = { x: 0, v: 0 };
    const drag = { off: 0, vel: 0, down: false, x: 0, t: 0, v: 0, moved: 0, id: -1 };
    let born = performance.now();
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, inside: false };
    let hovered = -1;


    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const { curve, split } = settings.current;
      const stepPx = size.w + gap;
      // Not an endless loop: the strip stops at the first and last panel.
      if (drag.off < 0 || drag.off > n - 1) {
        drag.off = clamp(drag.off, 0, n - 1);
        drag.vel = 0;
      }
      if (!drag.down) {
        drag.off += drag.vel * dt;
        drag.vel *= Math.exp(-dt * 2.2);
      }
      const goal = drag.off;
      if (!started) {
        pos.x = goal;
        started = true;
      }
      const sub = Math.ceil(dt / 0.008);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h;
        pos.x += pos.v * h;
        const target = reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55) * curve;
        bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h;
        bend.x += bend.v * h;
      }
      const spl = reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008) * split;

      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(U.view, W, H);
      gl.uniform2f(U.size, size.w, size.h);
      gl.uniform1f(U.bend, bend.x);
      gl.uniform1f(U.dist, Math.max(900, W * 1.1));
      gl.uniform1f(U.split, spl);
      gl.uniform1i(U.text, 0);
      gl.uniform1i(U.photo, 1);
      gl.uniform4f(U.img, 0, size.top, size.w, size.img);
      gl.uniform1f(U.radius, 10);
      const { parallax } = settings.current;
      const cy = H * 0.02;
      hovered = -1;
      const activeAnchors = new Set<HTMLAnchorElement>();
      let cursorMoving = false;
      const since = reduced ? 99 : (performance.now() - born) / 1000;
      const base = Math.floor(pos.x);
      const reach = Math.ceil((W / 2 + size.w) / stepPx) + 1;
      for (let k = Math.max(0, base - reach); k <= Math.min(n - 1, base + reach); k++) {
        const i = k;
        const x = (k - pos.x) * stepPx;
        if (Math.abs(x) > W / 2 + size.w) continue;
        const t = clamp((since - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1);
        const rv = 1 - (1 - t) ** 3;
        if (rv <= 0) continue;
        gl.uniform1f(U.reveal, rv);
        gl.uniform1f(U.par, reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4) * parallax);
        const art = items[i].art;
        gl.uniform1f(U.art, art ? 1 : 0);
        if (art && now - lastArt[i] >= 1000 / 18) {
          art(artContext, reduced ? 0 : now / 1000);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, photos[i]);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, artCanvas);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          lastArt[i] = now;
        }
        gl.uniform1f(U.aspect, art ? 1.5 : pictures[i].naturalWidth ? pictures[i].naturalWidth / pictures[i].naturalHeight : ratio);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photos[i]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform2f(U.center, x, cy);
        // Position real links over the WebGL cards (including the painted link
        // and caption). Native anchors support touch, modifier clicks and new tabs.
        const anchor = anchors.find((a) => Number(a.dataset.index) === i);
        if (anchor && rv > 0.9) {
          const dist = Math.max(900, W * 1.1);
          const project = (px: number) => {
            const z = bend.x * dist * (0.2 * Math.exp(-((px / (W * 0.5) / 0.5) ** 2)) - 0.1);
            return dist / (dist - z);
          };
          const a = x - size.w / 2, b = x + size.w / 2;
          const left = W / 2 + a * project(a);
          const right = W / 2 + b * project(b);
          const midScale = project(x);
          const top = H / 2 + (cy - size.h / 2 + (1 - rv) * size.h * 0.22) * midScale;
          anchor.style.left = `${left}px`;
          anchor.style.top = `${top}px`;
          anchor.style.width = `${right - left}px`;
          anchor.style.height = `${size.h * midScale}px`;
          anchor.style.display = "block";
          activeAnchors.add(anchor);
        }
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        const top = cy - size.h / 2 + size.top;
        if (ptr.inside && !drag.down && Math.abs(ptr.tx - x) < size.w / 2 && ptr.ty > top && ptr.ty < top + size.img) hovered = i;
      }

      anchors.forEach((a) => { if (!activeAnchors.has(a)) a.style.display = "none"; });
      if (dot) {
        const k = 1 - Math.exp(-dt * 10);
        ptr.x += (ptr.tx - ptr.x) * k;
        ptr.y += (ptr.ty - ptr.y) * k;
        const onGoal = hovered >= 0 && !reduced ? 1 : 0;
        if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(onGoal - ptr.on) > 1e-3) cursorMoving = true;
        ptr.on += (onGoal - ptr.on) * (1 - Math.exp(-dt * 9));
        dot.style.transform = `translate3d(${(W / 2 + ptr.x).toFixed(1)}px, ${(H / 2 + ptr.y).toFixed(1)}px, 0) translate(-50%, -50%) scale(${ptr.on.toFixed(3)})`;
      }
      el.style.cursor = hovered >= 0 && items[hovered].href ? "pointer" : "";

      const moving =
        (!reduced && items.some((it) => !!it.art)) ||
        (Number.isFinite(since) && since < 2) || Math.abs(goal - pos.x) > 1e-4 || Math.abs(pos.v) > 1e-3 || bend.x > 1e-3 || Math.abs(bend.v) > 1e-3 || drag.down || Math.abs(drag.vel) > 1e-3 || cursorMoving;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    let running = false;
    let visible = true;
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    io.observe(pane);

    layout();
    const loaders = pictures.map((img, i) => {
      const fn = () => {
        upload(i);
        wake();
      };
      img.addEventListener("load", fn);
      return fn;
    });
    Promise.all([document.fonts.ready, ...pictures.map((img) => img.decode().catch(() => undefined))]).then(() => {
      if (disposed) return;
      paintAll();
      items.forEach((_, i) => upload(i));
      born = performance.now();
      wake();
    });
    born = Infinity;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        layout();
        wake();
      }, 80);
    });
    ro.observe(pane);
    wake();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = pane.getBoundingClientRect();
      ptr.tx = e.clientX - b.left - b.width / 2;
      ptr.ty = e.clientY - b.top - b.height / 2;
      if (!ptr.inside) {
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
      }
      ptr.inside = true;
      wake();
    };
    const onLeave = () => {
      ptr.inside = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || e.button !== 0) return;
      drag.down = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.t = performance.now();
      drag.v = 0;
      drag.vel = 0;
      drag.moved = 0;
      wake();
    };
    const onDrag = (e: PointerEvent) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      drag.moved += Math.abs(dx);
      if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId)) pane.setPointerCapture(e.pointerId);
      const step = Math.max(1, size.w + gap);
      drag.off -= dx / step;
      const v = -dx / step / Math.max(0.008, (now - drag.t) / 1000);
      drag.v += (v - drag.v) * 0.35;
      drag.x = e.clientX;
      drag.t = now;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      drag.down = false;
      drag.vel = clamp(drag.v, -6, 6);
      wake();
    };
    // Dragging should never accidentally activate an anchor. A tap/click
    // without movement retains the browser's normal link navigation.
    const onClick = (e: MouseEvent) => {
      if (e.detail !== 0 && drag.moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();
    // Only a sideways wheel or trackpad swipe moves the strip; vertical scrolling always goes to the page.
    const onWheel = (e: WheelEvent) => {
      if (reduced || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1;
      drag.vel = 0;
      drag.off += ((e.deltaX * unit) / Math.max(1, size.w + gap)) * 0.9;
      wake();
    };
    pane.addEventListener("wheel", onWheel, { passive: false });
    pane.addEventListener("pointermove", onMove);
    pane.addEventListener("pointerleave", onLeave);
    pane.addEventListener("pointerdown", onDown);
    pane.addEventListener("pointermove", onDrag);
    pane.addEventListener("pointerup", onUp);
    pane.addEventListener("pointercancel", onUp);
    pane.addEventListener("click", onClick, true);
    pane.addEventListener("dragstart", onDragStart);
    return () => {
      disposed = true;
      pictures.forEach((img, i) => img.removeEventListener("load", loaders[i]));
      cancelAnimationFrame(raf);
      io.disconnect();
      clearTimeout(timer);
      ro.disconnect();
      pane.removeEventListener("pointermove", onMove);
      pane.removeEventListener("pointerleave", onLeave);
      pane.removeEventListener("wheel", onWheel);
      pane.removeEventListener("pointerdown", onDown);
      pane.removeEventListener("pointermove", onDrag);
      pane.removeEventListener("pointerup", onUp);
      pane.removeEventListener("pointercancel", onUp);
      pane.removeEventListener("click", onClick, true);
      pane.removeEventListener("dragstart", onDragStart);
      textures.forEach((t) => gl.deleteTexture(t));
      photos.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [items, accent, ink, titleWeight, captionWeight, titleFamily, stackColor, linkColor, ratio]);

  return (
    <section className={`ag ${className}`}>
      <div ref={panel} className="ag__pane">
        {children}
        <canvas ref={canvas} className="ag__canvas" aria-hidden="true" data-html2canvas-ignore="" />
        {cursor && (
          <div data-cursor aria-hidden="true" className="ag__cursor" style={{ transform: "scale(0)" }}>
            {cursor}
          </div>
        )}
        {items.map((it, i) => it.href && (
          <a key={i} className="ag__hit" data-index={i} href={it.href}
            target="_blank" rel="noopener noreferrer" tabIndex={-1}
            aria-label={`${it.title}: ${it.link ?? "View on GitHub"}`} />
        ))}
        <ul className="ag__sr">
          {items.map((it, i) => (
            <li key={i}>{it.href ? <a href={it.href} target="_blank" rel="noopener noreferrer">{`${it.title}. ${it.caption ?? ""}`}</a> : `${it.title}. ${it.caption ?? ""}`}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ArcGallery;
