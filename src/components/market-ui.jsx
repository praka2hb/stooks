import Link from 'next/link';
import { percent } from '../lib/market-data.mjs';
import stockList from '../lib/stock-list.json';
import { safeImage } from '../lib/coin-image';
import { RuleShape } from './ring';

const illustrations = new Set(['cat', 'rocket', 'goose', 'receipt']);

export function Brand() {
  return <Link className="wordmark" href="/" aria-label="Stooks home"><img src="/assets/stooks.svg" width="1869" height="624" alt="" /></Link>;
}

export function Avatar({ coin, large = false }) {
  const image = safeImage(coin.image);
  if (image) return <img className={`avatar avatar-image${large ? ' large-avatar' : ''}`} src={image} alt="" aria-hidden="true" />;
  const art = illustrations.has(coin.art) ? coin.art : 'initial';
  return <span className={`avatar avatar-${art}${large ? ' large-avatar' : ''}`} aria-hidden="true">{art === 'initial' && coin.symbol.slice(0, 2)}</span>;
}

// Stock logos from each token's on-chain contractURI() metadata (see scripts/sync-stocks.mjs).
const stockIcons = Object.fromEntries(stockList.filter(s => s.icon).map(s => [s.id, s.icon]));

export function StockAvatar({ stock }) {
  const icon = stock.icon || stockIcons[stock.id];
  if (icon) return <img className="stock-avatar stock-logo" src={icon} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
  return <span className="stock-avatar" style={{ '--stock-color': stock.color }} aria-hidden="true">{stock.id[0]}</span>;
}

/** A stock's logo as a small rounded tile, by stock id (e.g. NVDAc). A lettered tile when the stock has no logo. */
export function StockLogo({ id, className = '' }) {
  const icon = stockIcons[id];
  return icon
    ? <img className={`mx-logo ${className}`} src={icon} alt="" aria-hidden="true" loading="lazy" decoding="async" />
    : <span className={`mx-logo mx-logo-blank ${className}`} aria-hidden="true">{String(id ?? '?')[0]}</span>;
}

/** Direction is carried by the arrow as well as the sign, because the sky can be any colour behind it. */
export function Delta({ value }) {
  return <span className={`delta ${value < 0 ? 'negative' : value > 0 ? 'positive' : ''}`}>{value !== 0 && <i aria-hidden="true">{value < 0 ? '↓' : '↑'}</i>}{percent(value)}</span>;
}

export function RuleIcon({ id }) {
  return <RuleShape id={id} className="rule-icon" />;
}

export function Segmented({ label, options, value, onChange, className = '' }) {
  return (
    <div className={`segmented ${className}`} role="group" aria-label={label}>
      {options.map(([key, title]) => (
        <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>{title}</button>
      ))}
    </div>
  );
}
