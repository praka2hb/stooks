'use client';

import { isLive } from '../lib/chain';
import { stocks as sampleStocks } from '../lib/market-data.mjs';
import { loadQuotes, useLoader } from '../lib/onchain';
import { dexQuotes } from '../lib/stock-prices';
import stockList from '../lib/stock-list.json';

// Home page ticker tape: real stocks only (logo, ticker, price, move), in a dot-matrix face on a dark band.
// Live: the stocks with a Chainlink feed, priced by the on-chain oracle and refreshed every minute. The move is the
// oracle's daily move; until the oracle has one (it needs a reference close), the 24h change of the stock's deepest
// stablecoin pool on Base. Without a chain configured it shows the sample prices instead.

const ORDER = ['NVDA', 'TSLA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'SPCX', 'MSTR', 'CRCL', 'INTC', 'SNDK', 'ANT'];
const byId = Object.fromEntries(stockList.map(s => [s.id, s]));
const feedStocks = ORDER.map(t => byId[`${t}c`]).filter(s => s?.feed);
const sampleById = Object.fromEntries(sampleStocks.map(s => [s.id, s]));
const price = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function loadTape() {
  const addresses = feedStocks.map(s => s.address);
  const [oracle, dex] = await Promise.all([loadQuotes(addresses), dexQuotes(addresses).catch(() => ({}))]);
  return oracle.map(q => {
    const d = dex[q.address.toLowerCase()];
    return { address: q.address, price: q.price ?? d?.price ?? null, move: q.move ?? d?.change24h ?? null };
  });
}

function TapeItem({ stock, hidden }) {
  const ticker = stock.id.replace(/c$/, '');
  const dir = stock.move == null || stock.move === 0 ? 'flat' : stock.move > 0 ? 'up' : 'down';
  return (
    <span className={`tk-item tk-${dir}`}>
      {stock.icon && <img className="tk-logo" src={stock.icon} alt="" aria-hidden="true" decoding="async" />}
      <span className="tk-sym">{ticker}</span>
      <span className="tk-px">{stock.price == null ? '···' : price.format(stock.price)}</span>
      {stock.move != null && (
        <span className="tk-mv">
          <span aria-hidden="true">{dir === 'down' ? '▼' : dir === 'up' ? '▲' : '■'}</span>
          {Math.abs(stock.move).toFixed(2)}%
          {!hidden && <span className="sr-only">{dir === 'down' ? ' down' : dir === 'up' ? ' up' : ' unchanged'}</span>}
        </span>
      )}
    </span>
  );
}

export function StockTape({ className = '' }) {
  const quotes = useLoader(() => (isLive ? loadTape() : Promise.resolve(null)), [], isLive ? 60_000 : 0);
  const live = quotes.data && Object.fromEntries(quotes.data.map(q => [q.address.toLowerCase(), q]));
  const rows = feedStocks
    .map(s => {
      const q = live?.[s.address.toLowerCase()];
      const sample = isLive ? null : sampleById[s.id];
      return { ...s, price: q?.price ?? sample?.price ?? null, move: q?.move ?? sample?.move ?? null };
    })
    .filter(s => isLive || s.price != null);
  return (
    <div className={`tk ${className}`} role="region" aria-label={isLive ? 'Stock prices from the on-chain oracle' : 'Sample stock prices'}>
      <div className="tk-track">
        <div className="tk-set">{rows.map(s => <TapeItem key={s.id} stock={s} />)}</div>
        <div className="tk-set" aria-hidden="true">{rows.map(s => <TapeItem key={s.id} stock={s} hidden />)}</div>
      </div>
    </div>
  );
}
