'use client';

import { useEffect, useRef, useState } from 'react';

// The "stocks + hooks → stooks" loop from branding/motion (merge kit v3), drawn live on a transparent canvas so
// the stickers sit straight on the sky. Every frame is a pure function of time, so playback just asks for the
// frame at the current time. Pauses off screen; with reduced motion it shows the settled "stooks" frame.
// If WebGL or the scripts fail it falls back to the static wordmark.

const STILL_AT = 4.9; // seconds: "stooks" has settled and the shine has passed

let booting = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
}
function boot() {
  booting ??= loadScript('/motion/stooks-merge-assets.js')
    .then(() => loadScript('/motion/stooks-merge.js'))
    .then(() => window.STOOKS.init())
    .then(() => window.STOOKS);
  return booting;
}

export function MergeLoop({ className = '' }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    let raf = 0, visible = true, stopped = false;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(canvas);
    boot().then(S => {
      if (stopped) return;
      canvas.width = S.CFG.W;
      canvas.height = S.CFG.H;
      const g = canvas.getContext('2d');
      // the "built on base + uniswap" line follows the page ink, which flips with the sky
      const ink = () => { S.CFG.text.color = getComputedStyle(canvas).color; };
      ink();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.renderFrame(g, STILL_AT); return; }
      const t0 = performance.now();
      let n = 0;
      const tick = now => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        if (++n % 30 === 0) ink();
        S.renderFrame(g, ((now - t0) / 1000) % S.CFG.DUR);
      };
      raf = requestAnimationFrame(tick);
    }).catch(() => { if (!stopped) setFailed(true); });
    return () => { stopped = true; cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  if (failed) return <img className={`merge-loop ${className}`} src="/assets/stooks.svg" width="1869" height="624" alt="stooks" />;
  return <canvas ref={ref} className={`merge-loop ${className}`} role="img" aria-label="The words stocks and hooks merge into stooks" />;
}
