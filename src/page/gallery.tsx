import { createRoot } from 'react-dom/client';
import { ArcGallery, type ArcItem } from '../components/ui/arc-gallery';
import virality from '../assets/projects/virality.webp';
import brocery from '../assets/projects/brocery.webp';
import medecho from '../assets/projects/medecho.webp';
import trialmax from '../assets/projects/trialmax.webp';
import simopt from '../assets/projects/simopt.webp';
import eco from '../assets/projects/eco.webp';
import { projectArt } from './project-art';

const GH = 'https://github.com/Rashi181';
const ITEMS: ArcItem[] = [
  { image: virality, art: projectArt.virality, title: 'ViralityVerdict', caption: 'Best Pitch at HackUMass XIV. Evidence-first Instagram creator platform that surfaces explainable content ideas from captions, hashtags and hooks, with Gemini Reel feedback.', stack: 'Stack: Next.js, FastAPI, MongoDB, Gemini, FFmpeg, Meta OAuth.', link: 'View on GitHub ↗', href: `${GH}/ViralityVerdict` },
  { image: brocery, art: projectArt.brocery, title: 'Brocery', caption: 'HackGT project that turns WhatsApp group chats into aisle-organized grocery lists, extracting preferences, allergies and budgets. WebXR and Gemini Vision guide shoppers to matching products and track shared purchases.', stack: 'Stack: React, FastAPI, WebXR, Gemini Vision, Meta Muse, SAM.', link: 'View on GitHub ↗', href: `${GH}/Brocery` },
  { image: medecho, art: projectArt.medecho, title: 'MedEcho', caption: 'Chest X-ray classification with Grad-CAM heatmaps, plus clinical trial matching and multilingual patient explanations, built in 36 hours at HackPrinceton.', stack: 'Stack: PyTorch, Flask, React, Gemini, ElevenLabs, HeyGen.', link: 'View on GitHub ↗', href: 'https://github.com/Sanshiv123/MedEcho' },
  { image: trialmax, art: projectArt.trialmax, title: 'TrialMax', caption: 'Clinical trial eligibility intelligence with AI eligibility parsing, synthetic patient simulation and D3 views of funnels and trial sites, from Hack Harvard.', stack: 'Stack: React, TypeScript, FastAPI, NumPy, D3, Render.', link: 'View on GitHub ↗', href: 'https://github.com/Arnavvvkumar/TrialMax' },
  { image: simopt, art: projectArt.simopt, title: 'Simulation Optimization', caption: 'Research with Prof. Peter J. Haas on Bayesian optimization for discrete-event simulation: a Gaussian Process surrogate and custom solver benchmarked against continuous solvers.', stack: 'Stack: Python, SimOpt, Gaussian Processes.', link: 'SimOpt upstream ↗', href: 'https://github.com/simopt-admin/simopt' },
  { image: eco, art: projectArt.eco, title: 'EcoForecast', caption: 'Financial simulation platform with a custom engine for 20-year cost, ROI and carbon projections, plus an AI chatbot and real-time break-even insights.', stack: 'Stack: React, Node.js, Express, TypeScript, MongoDB.', link: 'View on GitHub ↗', href: `${GH}/EcoForecast` },
];

const THEME = {
  dark: { accent: '#8fb0ff', ink: 'rgba(242,239,232,0.94)', stack: '#f5b25a', link: '#5fd3b0' },
  light: { accent: '#2a47c9', ink: 'rgba(21,20,26,0.9)', stack: '#a8530b', link: '#0b7a5f' },
};

export function mountGallery(el: HTMLElement): void {
  const root = createRoot(el);
  const render = () => {
    const c = THEME[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
    root.render(
      <>
        <div className="container section-head gal-head">
          <h2 className="section-head__title" id="projects-title">Projects &amp; research</h2>
          <span className="section-head__meta">Drag or swipe sideways</span>
        </div>
        <ArcGallery items={ITEMS} curve={0.55} accent={c.accent} ink={c.ink} stackColor={c.stack} linkColor={c.link} titleFamily="'Fraunces Variable', Georgia, serif" titleWeight={700} captionWeight={600} />
      </>,
    );
  };
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
