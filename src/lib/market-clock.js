// New York market time. Weekends count as closed; exchange holidays are not modelled.
const NY = { timeZone: 'America/New_York' };
const PARTS = new Intl.DateTimeFormat('en-US', { ...NY, weekday: 'short', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: false });
const TIME = new Intl.DateTimeFormat('en-US', { ...NY, hour: 'numeric', minute: '2-digit' });

export const OPEN = 9.5, CLOSE = 16;

export function nyClock(now = new Date()) {
  const p = Object.fromEntries(PARTS.formatToParts(now).map(x => [x.type, x.value]));
  const hour = (Number(p.hour) % 24) + Number(p.minute) / 60 + Number(p.second) / 3600;
  const weekend = p.weekday === 'Sat' || p.weekday === 'Sun';
  const open = !weekend && hour >= OPEN && hour < CLOSE;
  return { hour, open, weekend, time: `${TIME.format(now)} ET`, label: weekend ? 'weekend, market closed' : open ? 'market open' : hour < OPEN ? 'before the bell' : 'after the bell' };
}

/** "2h 14m" until the closing bell, for an open market. */
export function untilBell(hour) {
  const m = Math.max(0, Math.round((CLOSE - hour) * 60));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

// Runs before first paint (layout.jsx) so the page opens in the right light: blue while New York trades, navy after the bell.
export const skyScript = `(function(){try{var p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});var h=(+p.hour%24)+p.minute/60;document.documentElement.dataset.sky=(p.weekday=='Sat'||p.weekday=='Sun'||h<9.5||h>=16)?'navy':'blue'}catch(e){}})()`;
