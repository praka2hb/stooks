'use client';

/**
 * Market price for stocks with no Chainlink feed, from their deepest USD-stablecoin DEX pool on Base (DexScreener,
 * which allows browser requests). Used to set a no-feed coin's starting price and to show dollar values.
 * Stocks with a feed are priced on-chain by OracleAdapter instead.
 */
const STABLES = new Set(['USDC', 'USDbC', 'USDT', 'DAI', 'USDS']);
const MIN_LIQUIDITY_USD = 1_000; // ignore dust pools whose price can be anything
const TTL_MS = 60_000;
const cache = new Map(); // address -> { at, value }

/** @returns {Promise<{ price: number, liquidityUsd: number, dex: string } | null>} null when no usable pool exists. */
export async function dexPrice(address) {
  const key = address.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  let value = null;
  try {
    const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${address}`, { signal: AbortSignal.timeout(10_000) });
    if (res.ok) {
      const { pairs } = await res.json();
      const best = (pairs || [])
        .filter(p => p.chainId === 'base' && p.baseToken?.address?.toLowerCase() === key && STABLES.has(p.quoteToken?.symbol))
        .filter(p => Number(p.liquidity?.usd) >= MIN_LIQUIDITY_USD && Number(p.priceUsd) > 0)
        .sort((a, b) => Number(b.liquidity.usd) - Number(a.liquidity.usd))[0];
      if (best) value = { price: Number(best.priceUsd), liquidityUsd: Number(best.liquidity.usd), dex: best.dexId };
    }
  } catch {
    value = null;
  }
  cache.set(key, { at: Date.now(), value });
  return value;
}

/**
 * Price and 24h change for up to 30 stocks in one request, from each stock's top pool on Base, when that pool is
 * against a USD stablecoin (so the change is the stock's alone). The per-chain endpoint returns one pool per token;
 * the older /latest/dex/tokens caps the whole answer at 30 pools, which one busy stock can fill.
 * Used by the home page tape for the move when the oracle has no daily move yet.
 * @returns {Promise<Record<string, { price: number, change24h: number | null }>>} keyed by lowercase address.
 */
export async function dexQuotes(addresses) {
  const res = await fetch(`https://api.dexscreener.com/tokens/v1/base/${addresses.join(',')}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`DexScreener ${res.status}`);
  const body = await res.json();
  const best = {};
  for (const p of (Array.isArray(body) ? body : body?.pairs) || []) {
    const key = p.baseToken?.address?.toLowerCase();
    const liquidity = Number(p.liquidity?.usd);
    if (p.chainId !== 'base' || !STABLES.has(p.quoteToken?.symbol) || !(liquidity >= MIN_LIQUIDITY_USD) || !(Number(p.priceUsd) > 0)) continue;
    if (!best[key] || liquidity > best[key].liquidity) best[key] = { liquidity, pair: p };
  }
  return Object.fromEntries(Object.entries(best).map(([key, { pair }]) => {
    const change = Number(pair.priceChange?.h24);
    return [key, { price: Number(pair.priceUsd), change24h: Number.isFinite(change) ? change : null }];
  }));
}
