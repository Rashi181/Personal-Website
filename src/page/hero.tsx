import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import InkRidges, { colorToRgb, renderStill, type StillOpts } from '../components/ui/ink-ridges';
import { stills } from './stills';

const HERO: StillOpts = { layers: 4, seed: 7, horizon: 0.62, mist: 0.6, grain: 0.3, clouds: 0.35, glow: 0.45, sun: true, sunPosition: [0.78, 0.74], sunSize: 0.07 };
const PAL = { light: { paper: '#f6f4ef', ink: '#15141a', night: false }, dark: { paper: '#0b0b0f', ink: '#f2efe8', night: true } };

export function mountHero(el: HTMLElement, html: string): void {
  stills.ridges = (theme) => {
    const live = document.querySelector<HTMLCanvasElement>('canvas[data-ridges-canvas]');
    if (!live) return null;
    const p = PAL[theme];
    const ink = colorToRgb(p.ink)!;
    const url = renderStill(HERO, live.width, live.height, colorToRgb(p.paper)!, ink, p.night ? ink : colorToRgb('#b5402a')!, p.night);
    return url ? { url } : null;
  };
  const root = createRoot(el);
  const render = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const t = PAL[dark ? 'dark' : 'light'];
    root.render(
      <InkRidges {...HERO} paperColor={t.paper} inkColor={t.ink} sunColor="#b5402a" moon={dark} className="hero-wrap" paintIn={2000} drift={0.05} parallax={0.03} scrollDepth={0.35} birds={5} birdsEvery={14} label="An ink landscape of layered mountain ridges in mist, painted by code">
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </InkRidges>,
    );
  };
  flushSync(render);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
