// The open ring from the product video. One device, many meanings: rules, the clock, the vault's share, days.
// Fractions run clockwise from the top. viewBox is 600 wide, the ring's radius is 262.
const R = 262;
const point = (f, r = R) => [300 + r * Math.sin(f * 2 * Math.PI), 300 - r * Math.cos(f * 2 * Math.PI)].map(v => v.toFixed(2));

export function arcPath(from, to, r = R) {
  if (to - from >= 0.9995) return `M${point(0, r)}A${r} ${r} 0 1 1 ${point(0.5, r)}A${r} ${r} 0 1 1 ${point(0.99999, r)}`;
  return `M${point(from, r)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to, r)}`;
}

/** An arc that draws itself on when `on` turns true. */
export function Arc({ from, to, on = true, r = R, className = '', style, delay = 0 }) {
  return <path className={`ring-arc ${on ? 'on' : ''} ${className}`} d={arcPath(from, to, r)} pathLength="1" style={{ transitionDelay: on ? `${delay}ms` : '0ms', ...style }} />;
}

export function Ring({ children, className = '', track = true, label }) {
  return (
    <svg className={`ring ${className}`} viewBox="0 0 600 600" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {track && <circle className="ring-track" cx="300" cy="300" r={R} />}
      {children}
    </svg>
  );
}

export const ringPoint = point;

// Icons drawn as plain shapes, shared by the story, the launch ring and the rule lists.
const shapes = {
  diamond: <path d="M50 6 92 50 50 94 8 50Z" />,
  bell: <><path d="M50 8c-19 0-29 14-29 33 0 21-5 28-11 34h80c-6-6-11-13-11-34C79 22 69 8 50 8Z" /><circle cx="50" cy="86" r="9" /></>,
  red: <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"><path d="M10 22 40 52 56 38 88 74" /><path d="M92 44v36H56" /></g>,
  earnings: <path d="M50 2 60 30 86 14 72 40 98 50 72 60 86 86 60 70 50 98 40 70 14 86 28 60 2 50 28 40 14 14 40 30Z" />,
  floor: <g fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round"><path d="M10 44c13-13 27-13 40 0s27 13 40 0" /><path d="M10 72c13-13 27-13 40 0s27 13 40 0" /></g>,
  shadow: <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"><path d="M12 60 34 34 54 54 88 20" /><path d="M12 88 34 66 54 84 88 52" opacity=".45" /></g>,
  pass: <path d="M50 4 62 36 96 38 70 60 79 94 50 75 21 94 30 60 4 38 38 36Z" />,
  lock: <><path d="M28 48V34a22 22 0 0 1 44 0v14" fill="none" stroke="currentColor" strokeWidth="13" /><path d="M14 46h72v38a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12Z" /></>,
};
export function RuleShape({ id, className = 'rule-shape' }) {
  return <svg className={className} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">{shapes[id] ?? shapes.diamond}</svg>;
}
