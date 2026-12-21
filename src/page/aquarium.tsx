import { createRoot } from 'react-dom/client';
import { AsciiAquarium } from '../components/ui/ascii-aquarium';

const LIGHT = { background: '#f6f4ef', gridColor: '#ebe7de', colors: ['#b0742f', '#c06f1a', '#3f6fa8', '#1f2bb8'], highlight: '#fff6e0', shoalColor: '#5e5c66', minnowColor: '#4a4a58', driftColor: '#4b4f9a', wakeColor: '#6f6c75', bubbleColor: '#3b3a44' };
const DARK = { background: '#0b0b0f', gridColor: '#15151a' };

/** Your AsciiAquarium, as a fixed viewport-sized layer behind everything below the hero. */
export function mountAquarium(app: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'tank';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.setAttribute('data-html2canvas-ignore', ''); // live canvas isn't snapshotted
  app.prepend(wrap);
  const root = createRoot(wrap);
  let paused = true;
  wrap.style.visibility = 'hidden';
  const render = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    root.render(<AsciiAquarium {...(dark ? DARK : LIGHT)} interactive={false} paused={paused} style={{ width: '100%', height: '100%', minHeight: 0 }} />);
  };
  const projects = app.querySelector<HTMLElement>('#projects')!;
  const updateBounds = () => {
    // Keep the canvas viewport-sized, but clip it to the page region from
    // the Projects heading to the bottom of the footer at every scroll position.
    const viewport = window.innerHeight;
    const clamp = (value: number) => Math.max(0, Math.min(viewport, value));
    const top = clamp(projects.getBoundingClientRect().top);
    const bottom = clamp(viewport - app.getBoundingClientRect().bottom);
    wrap.style.clipPath = `inset(${top}px 0 ${bottom}px 0)`;
    const hidden = top + bottom >= viewport;
    wrap.style.visibility = hidden ? 'hidden' : 'visible';
    if (hidden !== paused) { paused = hidden; render(); }
  };
  render();
  updateBounds();
  window.addEventListener('scroll', updateBounds, { passive: true });
  window.addEventListener('resize', updateBounds);
  const boundsObserver = new ResizeObserver(updateBounds);
  boundsObserver.observe(app);
  boundsObserver.observe(projects);
  const hero = app.querySelector<HTMLElement>('#hero-root');
  if (hero) boundsObserver.observe(hero);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
