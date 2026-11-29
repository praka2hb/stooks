import Link from 'next/link';
import { compactDollars, originalCoins, stockById } from '../lib/market-data.mjs';
import { coinPath } from '../lib/routes.mjs';
import { Delta, StockLogo } from './market-ui';

// The landing page's card pieces: the sky turns navy and content sits on cards with real logos and art.
// The app pages use the same cards and logos through the shared panel styles in globals.css.

const ticker = id => id.replace(/c$/, '');

export function SectionHead({ id, title, link, href }) {
  return (
    <div className="mx-head">
      <h2 id={id}>{title}</h2>
      {link && <Link className="mx-more" href={href}>{link}</Link>}
    </div>
  );
}

const heroLogos = ['NVDA', 'TSLA', 'AAPL', 'SPCX', 'MSFT', 'GOOGL'];

export function PairsWith({ count }) {
  return (
    <Link href="/markets/" className="mx-pairs-with">
      <span className="mx-stack">{heroLogos.map(t => <StockLogo key={t} id={`${t}c`} />)}</span>
      <span>pairs with NVDA, TSLA and {count - 2} more</span>
    </Link>
  );
}

export function TrendingCoins() {
  const coins = originalCoins.filter(coin => coin.art);
  return (
    <div className="mx-rail">
      {coins.map(coin => {
        const s = stockById[coin.stock];
        return (
          <Link key={coin.id} href={coinPath(coin.id)} className="mx-coin-card">
            <span className={`mx-coin-art art-${coin.art}`} aria-hidden="true" />
            <span className="mx-chip"><StockLogo id={coin.stock} />{ticker(coin.stock)}</span>
            <span className="mx-coin-foot">
              <strong>${coin.symbol}</strong>
              <small>{coin.name} · paired with {s?.name ?? ticker(coin.stock)}</small>
              <span className="mx-coin-meta"><Delta value={coin.change} /><span>{compactDollars.format(coin.cap)} cap</span></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function Versus({ rows }) {
  return (
    <div className="mx-card mx-versus" role="table" aria-label="Other stock launchpads compared with Stooks">
      <div className="mx-versus-row mx-versus-head" role="row">
        <span role="columnheader" /><span role="columnheader">others</span><span role="columnheader" className="us">stooks</span>
      </div>
      {rows.map(([topic, them, us]) => (
        <div className="mx-versus-row" role="row" key={topic}>
          <span role="rowheader">{topic}</span><span role="cell" className="them">{them}</span><span role="cell" className="us">{us}</span>
        </div>
      ))}
    </div>
  );
}

export function Stats({ items }) {
  return (
    <dl className="mx-stats">
      {items.map(s => <div key={s.text} className="mx-card"><dd>{s.value}</dd><dt>{s.text}</dt></div>)}
    </dl>
  );
}
