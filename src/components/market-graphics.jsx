'use client';

import { useEffect, useRef, useState } from 'react';
import { drawBell, drawSeries, makeSeries } from '../lib/graphics.mjs';
import { onSky } from '../lib/sky';

export function BellFigure() {
  const [session, setSession] = useState('open');
  const canvasRef = useRef(null);
  const isOpen = session === 'open';
  const fee = isOpen ? '0.80' : '1.50';

  useEffect(() => {
    const canvas = canvasRef.current;
    const paint = () => drawBell(canvas, !isOpen);
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    paint();
    return () => resize.disconnect();
  }, [isOpen]);

  return (
    <figure className="hero-figure" aria-label="Interactive Bell Mode example">
      <div className="figure-top"><span><span className="figure-square" /> BELL MODE</span><span>SIMULATION</span></div>
      <canvas ref={canvasRef} id="bell-art" width="720" height="400" aria-hidden="true" />
      <div className="figure-callout">
        <span className="figure-state">MARKET {session.toUpperCase()}</span>
        <strong id="hero-fee">{fee}<span>%</span></strong>
        <span>TRADING FEE</span>
      </div>
      <div className="figure-bottom">
        <div className="session-switch" role="group" aria-label="Simulate stock market session">
          <button type="button" aria-pressed={isOpen} onClick={() => setSession('open')}>Open</button>
          <button type="button" aria-pressed={!isOpen} onClick={() => setSession('closed')}>Closed</button>
        </div>
        <span className="figure-hint" aria-live="polite">Market {session} · {fee}% example fee</span>
      </div>
    </figure>
  );
}

export function MarketChart({ coin, range = '24h', expanded = false, fill = false }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const series = makeSeries(coin, range);
    // Lines take the ink of the page, which changes with the market. A falling coin's small line is dashed.
    const paint = () => {
      const color = getComputedStyle(canvas).color;
      drawSeries(canvas, series, expanded ? { large: true, color, benchmark: makeSeries(coin, range, true) } : { color, fill, dashed: coin.change < 0 });
    };
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    paint();
    const timers = [];
    const offSky = onSky(() => { for (const ms of [60, 300, 620]) timers.push(setTimeout(paint, ms)); });
    return () => { resize.disconnect(); offSky(); timers.forEach(clearTimeout); };
  }, [coin, range, expanded, fill]);

  return expanded
    ? <canvas ref={canvasRef} id="coin-chart" role="img" aria-label="Illustrative normalized price trend for the meme and its paired stock" />
    : <canvas ref={canvasRef} aria-hidden="true" />;
}
