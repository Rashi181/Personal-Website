import markup from './page.html?raw';
import './page.css';
import { mountGallery } from './gallery';
import { mountHero } from './hero';
import { mountAquarium } from './aquarium';
import { mountTimeline } from './scenes';

/** Injects the static portfolio markup. Called synchronously before first paint. */
export function mountPage(target: HTMLElement): void {
  target.innerHTML = markup;

  const tpl = target.querySelector<HTMLTemplateElement>('#hero-src')!;
  mountHero(target.querySelector<HTMLElement>('#hero-root')!, tpl.innerHTML);
  tpl.remove();
  mountTimeline(target);
  mountGallery(target.querySelector<HTMLElement>('#arc-root')!);
  mountAquarium(target);
}
