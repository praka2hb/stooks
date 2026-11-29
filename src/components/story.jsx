'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { ripple, useSky } from '../lib/sky';
import { Arc, Ring, RuleShape, ringPoint } from './ring';

// The product video as a scroll story. The ring and the ticker hold the centre; each step changes the market.
// Figures are the site's sample coin, CHIPS on NVDAc, with the default rule settings.
const STEPS = [
  { id: 'pick', sky: 'blue', title: 'pick a stock.', note: count => `${count} tokenized stocks on base` },
  { id: 'rules', sky: 'blue', title: 'set the rules.', sub: '4 of 4' },
  { id: 'lock', sky: 'blue', title: 'locked on-chain.' },
  { id: 'bell', sky: 'navy', title: 'after the bell.', left: ['US market', 'closed'], right: ['CHIPS trading fee', [1, 1.75, 2, '%'], 'was 1.00%'] },
  { id: 'red', sky: 'red', title: 'red day. the vault takes more.', left: ['NVDAc today', '−3.0%'], right: ['fees to the vault', [67, 92, 0, '%'], 'was 67%'] },
  { id: 'mint', sky: 'mint', title: 'good earnings.\n100% payouts for a week.', sub: '7 days', left: ['NVDAc after earnings', '+4.2%'], right: ['redemption payout', [50, 100, 0, '%'], 'was 50%'] },
  { id: 'vault', sky: 'blue', title: 'every trade fills the vault.', level: 0.42 },
  { id: 'fade', sky: 'slate', title: 'hype fades?', big: ['sell 1,000,000 CHIPS', [1.5179, 0.3204, 4, ''], 'if CHIPS falls 79%'] },
  { id: 'redeem', sky: 'mint', title: 'redeem it.', big: ['burn 1,000,000 CHIPS', [0.3204, 0.5291, 4, ''], 'same coins, at 100% payout'] },
];
const RULES = [['diamond', 'Diamond Redeem', 0.75, 1], ['bell', 'Bell Mode', 0, 0.25], ['red', 'Red Day Boost', 0.5, 0.75], ['earnings', 'Earnings Bomb', 0.25, 0.5]];
const ROWS = [
  'HIMSc RIVNc SONYc GMEc BIDUc PYPLc LULUc DUOLc QCOMc SOFIc ADBEc',
  'TSLAc METAc AAPLc NFLXc AMZNc RDDTc AMCc GOOGLc MCDc ORCLc',
  'MSTRc AMDc HOODc SPCXc CRCLc  MSFTc INTCc AVGOc ARMc MUc',
  'NIOc RBLXc AAOIc LLYc PTONc WDCc SAPc CRWVc NOKc RKLBc',
  'DJTc VALEc SEc MRNAc HTZc BILIc LITEc PFEc BACc VSTc CMGc',
].map(r => r.split(' '));
const DROPS = [['buy $120', 62], ['sell $80', 20], ['buy $400', 74], ['buy $60', 34], ['sell $250', 8]];
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A number that rolls from a to b each time it becomes active. */
function Roll({ value: [from, to, digits, suffix], on }) {
  const ref = useRef(null);
  useEffect(() => {
    const show = v => { if (ref.current) ref.current.textContent = `${v.toFixed(digits)}${suffix}`; };
    if (!on || reduced()) { show(to); return undefined; }
    let raf = 0; const start = performance.now() + 450;
    const tick = now => {
      const k = Math.min(1, Math.max(0, (now - start) / 800)), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      show(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    show(from); raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, from, to, digits, suffix]);
  return <span ref={ref}>{to.toFixed(digits)}{suffix}</span>;
}

function Title({ text, on }) {
  let i = 0;
  return (
    <h3 className={`type${on ? ' on' : ''}`} aria-label={text.replace('\n', ' ')}>
      {text.split('\n').map(line => (
        <span className="type-line" key={line} aria-hidden="true">
          {line.split(' ').map((word, w) => <Fragment key={w}>{w > 0 && ' '}<span className="type-word">{[...word].map(ch => <i key={i} style={{ '--i': i++ }}>{ch}</i>)}</span></Fragment>)}
        </span>
      ))}
    </h3>
  );
}

function StoryRing({ at }) {
  const is = (...ids) => ids.includes(at);
  const [hx, hy] = ringPoint(18.2 / 12 - 1);
  return (
    <Ring className={`story-ring at-${at}`}>
      {RULES.map(([id, , a, b], i) => <Arc key={id} from={a + 0.018} to={b - 0.018} on={is('rules')} delay={150 + i * 170} className={is('lock') ? 'gone' : ''} />)}
      <Arc from={0} to={1} on={is('lock')} className="ring-lock" />
      <Arc from={9.5 / 12} to={16 / 12} on={is('bell')} className="ring-session" />
      <circle className={`ring-dot${is('bell') ? ' on' : ''}`} cx={hx} cy={hy} r="26" />
      <path className={`ring-arc ring-share${is('red') ? ' on' : ''}`} d="M300 38A262 262 0 1 1 299.9 38" pathLength="100" />
      {Array.from({ length: 7 }, (_, i) => <Arc key={i} from={i / 7 + 0.014} to={(i + 1) / 7 - 0.014} on={is('mint')} delay={400 + i * 110} />)}
      <g className="ring-ticker"><text x="300" y="342" className="ring-name">NVDAc</text></g>
      <g className={`ring-padlock${is('lock') ? ' on' : ''}`} fill="currentColor"><path className="shackle" d="M276 408v-18a24 24 0 0 1 48 0v18" fill="none" stroke="currentColor" strokeWidth="14" /><path d="M256 404h88v46a14 14 0 0 1-14 14h-60a14 14 0 0 1-14-14Z" /></g>
    </Ring>
  );
}

export function Story({ count }) {
  const root = useRef(null);
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  const step = STEPS[at];
  useSky({ state: step.sky, level: step.level ?? 0 }, 5, near);

  useEffect(() => {
    const el = root.current;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = el.getBoundingClientRect(), vh = innerHeight, track = box.height - vh;
      const f = Math.min(1, Math.max(0, -box.top / track)) * STEPS.length;
      setNear(box.top < vh * 0.5 && box.bottom > vh * 0.5);
      setAt(Math.min(STEPS.length - 1, Math.floor(f)));
      el.style.setProperty('--p', Math.min(1, Math.max(0, (vh * 0.5 - box.top) / (vh * 0.95))).toFixed(4));
    };
    const queue = () => { raf ||= requestAnimationFrame(measure); };
    measure();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
  }, []);

  // Each beat lands as a ripple from the ring.
  useEffect(() => { if (near && at > 0) ripple(0.5, 0.56, 0.5); }, [at, near]);

  return (
    <section id="story" ref={root} className="story" style={{ '--steps': STEPS.length }} aria-labelledby="story-title">
      <h2 id="story-title" className="sr-only">How Stooks works</h2>
      <div className={`story-stage at-${step.id}`}>
        <div className="story-rows" aria-hidden="true">
          {ROWS.map((row, j) => {
            const gap = row.indexOf('');
            return (
              <div key={j} style={{ '--v': [0.62, 0.82, 1, 0.82, 0.62][j], '--j': j - 2 }}>
                {gap < 0 ? <p className="whole">{row.map(s => <span key={s}>{s}</span>)}</p> : <><p className="before">{row.slice(0, gap).map(s => <span key={s}>{s}</span>)}</p><p className="story-gap">NVDAc</p><p className="after">{row.slice(gap + 1).map(s => <span key={s}>{s}</span>)}</p></>}
              </div>
            );
          })}
        </div>
        <div className="story-ring-wrap">
          <StoryRing at={step.id} />
          <div className={`story-rules${step.id === 'rules' ? ' on' : ''}`} aria-hidden="true">
            {RULES.map(([id, name], i) => <span key={id} style={{ '--n': i }}><RuleShape id={id} />{name}</span>)}
          </div>
        </div>
        <div className={`story-drops${step.id === 'vault' ? ' on' : ''}`} aria-hidden="true">{DROPS.map(([t, x], i) => <span key={t} style={{ '--x': `${x}%`, '--n': i }}>{t}</span>)}</div>
        <ol className="story-steps">
          {STEPS.map((s, i) => {
            const on = i === at;
            return (
              <li key={s.id} className={`story-step${on ? ' on' : ''}`}>
                <Title text={s.title} on={on} />
                {s.note && <p className="story-note">{s.note(count)}</p>}
                {s.sub && <p className="story-sub">{s.sub}</p>}
                {s.left && <dl className="story-col left"><dt>{s.left[0]}</dt><dd>{s.left[1]}</dd></dl>}
                {s.right && <dl className="story-col right"><dt>{s.right[0]}</dt><dd><Roll value={s.right[1]} on={on} /></dd><dd className="small">{s.right[2]}</dd></dl>}
                {s.big && <dl className="story-big"><dt>{s.big[0]}</dt><dd><Roll value={s.big[1]} on={on} /><em>NVDAc</em></dd><dd className="small">{s.big[2]}</dd></dl>}
                {(s.left || s.big || s.id === 'vault') && <p className="story-example">example</p>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
