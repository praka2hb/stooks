'use client';

import { useEffect, useState } from 'react';
import { CLOSE, OPEN, nyClock, untilBell } from '../lib/market-clock';
import { Arc, Ring, ringPoint } from './ring';

/** New York time, ticking. null until mounted, so the server and the first client render agree. */
export function useNyClock() {
  const [clock, setClock] = useState(null);
  useEffect(() => {
    const tick = () => setClock(nyClock());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return clock;
}

/** The clock from the opening of the video, running on real New York time. Before it mounts it reads 4:00. */
export function BellClock() {
  const clock = useNyClock();
  const hour = clock?.hour ?? CLOSE;
  const minute = (hour % 1) * 60;
  return (
    <Ring className="bell-clock" label={clock ? `New York time ${clock.time}, ${clock.label}` : 'New York market clock'}>
      <Arc className="clock-hours" from={OPEN / 12} to={CLOSE / 12} />
      {[12, 3, 6, 9].map(n => { const [x, y] = ringPoint(n / 12, 206); return <text key={n} x={x} y={Number(y) + 15}>{n}</text>; })}
      <g className="hand hour" style={{ transform: `rotate(${(hour % 12) * 30}deg)` }}><path d="M300 300V178" /></g>
      <g className="hand minute" style={{ transform: `rotate(${minute * 6}deg)` }}><path d="M300 300V138" /></g>
      <circle className="hub" cx="300" cy="300" r="18" />
    </Ring>
  );
}

export function BellStatus() {
  const clock = useNyClock();
  if (!clock) return <p className="bell-status" aria-hidden="true">&nbsp;</p>;
  return (
    <p className="bell-status">
      <i className={clock.open ? 'on' : ''} aria-hidden="true" />
      {clock.open ? `${clock.time}. ${untilBell(clock.hour)} to the bell` : `${clock.time}. ${clock.label}`}
    </p>
  );
}
