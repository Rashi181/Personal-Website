/** Registry so the ink-transition snapshotter can swap live WebGL canvases for per-theme still frames. */
export const stills: { ridges: ((theme: 'light' | 'dark') => { url: string } | null) | null } = { ridges: null };
