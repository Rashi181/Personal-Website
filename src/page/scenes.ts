/** DOM/SVG scenes (not WebGL) so html2canvas can snapshot them for the ink transition. Literal colours per theme for the same reason. */
const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;

function ridge(seed: number, base: number, amp: number, n = 12): string {
  const r = rng(seed), p: number[][] = [];
  for (let i = 0; i <= n; i++) p.push([(i * 1200) / n, base - r() * amp]);
  const g = (i: number, j: number) => p[i]![j]!;
  let d = `M0 600 L0 ${g(0, 1)}`;
  for (let i = 1; i <= n; i++) d += ` Q${g(i - 1, 0)} ${g(i - 1, 1)} ${(g(i - 1, 0) + g(i, 0)) / 2} ${(g(i - 1, 1) + g(i, 1)) / 2}`;
  return d + ` L1200 ${g(n, 1)} L1200 600Z`;
}

const PAL = {
  light: { ink: '#15141a', sun: '#d4471f', op: [0.08, 0.16, 0.3, 0.5] },
  dark: { ink: '#f2efe8', sun: '#e9e4d8', op: [0.06, 0.1, 0.18, 0.3] },
};

export function mountRidges(el: HTMLElement): void {
  el.className = 'ridges';
  el.innerHTML = (['light', 'dark'] as const)
    .map((t) => {
      const { ink, sun, op } = PAL[t];
      const paths = op.map((o, i) => `<path d="${ridge(7 + i * 5, 330 + i * 62, 120 + i * 16)}" fill="${ink}" fill-opacity="${o}"/>`).join('');
      return `<svg class="ridges__svg ridges__svg--${t}" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice"><circle cx="930" cy="170" r="52" fill="${sun}" fill-opacity="${t === 'light' ? 0.92 : 0.85}"/>${paths}</svg>`;
    })
    .join('');
}

const PROFILE = 'https://github.com/Rashi181?tab=repositories';
const PROJECTS: { k: string; name: string; gh?: string; meta: string; desc: string }[] = [
  { k: 'bars', name: 'ViralityVerdict', gh: 'https://github.com/Rashi181/ViralityVerdict', meta: 'Next.js · FastAPI · MongoDB · Gemini · Nov 2026', desc: 'Best Pitch at HackUMass XIV. Evidence-first Instagram creator platform that analyzes captions, hashtags, formats and hooks to surface explainable content opportunities, with read-only Meta OAuth and Gemini Reel feedback.' },
  { k: 'heat', name: 'MedEcho', gh: 'https://github.com/Sanshiv123/MedEcho', meta: 'PyTorch · Flask · React · HackPrinceton 2026', desc: 'Chest X-ray classification (DenseNet-121) with Grad-CAM heatmaps, plus clinical-trial matching and multilingual patient explanations across 4 REST APIs, built in 36 hours.' },
  { k: 'funnel', name: 'TrialMax', gh: 'https://github.com/Arnavvvkumar/TrialMax', meta: 'React · TypeScript · FastAPI · D3 · Hack Harvard 2026', desc: 'Clinical trial eligibility intelligence: AI eligibility parsing, synthetic patient simulation and D3 views of funnels, exclusion overlap and rare-disease trial sites.' },
  { k: 'gp', name: 'Simulation Optimization', gh: 'https://github.com/simopt-admin/simopt', meta: 'Bayesian Optimization · Gaussian Processes · SimOpt', desc: 'Research under Prof. Peter J. Haas: a Gaussian Process surrogate and custom BO solver for discrete-event simulation, benchmarked against continuous solvers.' },
  { k: 'growth', name: 'EcoForecast', gh: 'https://github.com/Rashi181/EcoForecast', meta: 'React · Node.js · Express · TypeScript · MongoDB · Feb 2026', desc: 'Financial simulation platform with a custom engine for 20-year cost, ROI and carbon projections, an AI chatbot and break-even insights.' },
];

function art(k: string, ink: string, acc: string): string {
  const s = (b: string) => `<svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice">${b}</svg>`;
  switch (k) {
    case 'bars': return s([40, 90, 60, 130, 100, 150, 120].map((h, i) => `<rect x="${24 + i * 38}" y="${170 - h}" width="24" height="${h}" rx="4" fill="${i === 5 ? acc : ink}" fill-opacity="${i === 5 ? 1 : 0.28}"/>`).join(''));
    case 'heat': return s(`<ellipse cx="150" cy="95" rx="92" ry="74" fill="${ink}" fill-opacity="0.12"/><circle cx="178" cy="82" r="46" fill="${acc}" fill-opacity="0.25"/><circle cx="182" cy="80" r="26" fill="${acc}" fill-opacity="0.55"/><circle cx="184" cy="79" r="10" fill="${acc}"/>`);
    case 'funnel': return s(([[30, 270], [60, 240], [90, 200], [120, 150], [150, 110]] as [number, number][]).map(([y, w], i) => `<rect x="${150 - w / 2}" y="${y + 6}" width="${w}" height="22" rx="5" fill="${i === 4 ? acc : ink}" fill-opacity="${i === 4 ? 1 : 0.14 + i * 0.05}"/>`).join(''));
    case 'gp': return s(`<path d="M10 120 C70 40 110 150 160 90 S250 50 290 80 L290 130 C250 100 200 150 160 140 S70 150 10 160Z" fill="${acc}" fill-opacity="0.2"/><path d="M10 140 C70 95 110 145 160 115 S250 90 290 105" fill="none" stroke="${acc}" stroke-width="3"/>${[40, 100, 160, 230].map((x, i) => `<circle cx="${x}" cy="${[128, 122, 115, 96][i]}" r="4" fill="${ink}"/>`).join('')}`);
    default: return s(`<path d="M10 170 C80 165 130 140 180 100 S260 40 292 20" fill="none" stroke="${acc}" stroke-width="3"/><path d="M10 170 C80 168 140 160 190 140 S260 120 292 110" fill="none" stroke="${ink}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="5 5"/>`);
  }
}

export function mountArc(el: HTMLElement): void {
  const mk = (t: 'light' | 'dark', p: (typeof PROJECTS)[number]) => `<div class="card__art card__art--${t}">${art(p.k, PAL[t].ink, t === 'light' ? '#d4471f' : '#ff6b3d')}</div>`;
  el.innerHTML = `<div class="arc__track">${PROJECTS.map((p, i) => `<article class="arc__card"><p class="arc__n">0${i + 1}</p>${mk('light', p)}${mk('dark', p)}<h3>${p.name}</h3><p class="card__meta">${p.meta}</p><p class="card__desc">${p.desc}</p><a class="card__gh" href="${p.gh ?? PROFILE}" target="_blank" rel="noopener noreferrer">${p.k === 'gp' ? 'SimOpt upstream' : p.gh ? 'View on GitHub' : 'GitHub profile'} →</a></article>`).join('')}</div>`;
  const cards = [...el.querySelectorAll<HTMLElement>('.arc__card')];
  let raf = 0;
  const update = () => {
    raf = 0;
    const mid = el.scrollLeft + el.clientWidth / 2;
    for (const c of cards) {
      const d = (c.offsetLeft + c.offsetWidth / 2 - mid) / 380;
      c.style.transform = `translateY(${(d * d * 34).toFixed(1)}px) rotate(${(d * 5).toFixed(2)}deg) scale(${(1 - Math.min(Math.abs(d), 2) * 0.06).toFixed(3)})`;
    }
  };
  const tick = () => (raf ||= requestAnimationFrame(update));
  el.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);
  let down = false, x0 = 0, s0 = 0;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { down = true; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('is-drag'); } });
  window.addEventListener('pointermove', (e) => { if (down) el.scrollLeft = s0 - (e.clientX - x0); });
  window.addEventListener('pointerup', () => { down = false; el.classList.remove('is-drag'); });
  requestAnimationFrame(() => { el.scrollLeft = 0; update(); });
}

/** Experiences slide in from the side and settle onto the timeline as they scroll into view. */
export function mountTimeline(root: HTMLElement): void {
  const items = [...root.querySelectorAll<HTMLElement>('.timeline li')];
  if (!('IntersectionObserver' in window)) return items.forEach((i) => i.classList.add('in'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
  items.forEach((i) => io.observe(i));
}
