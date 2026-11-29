import Link from 'next/link';
import { PairsWith, SectionHead, Stats, TrendingCoins, Versus } from '../components/home-mix';
import { BuiltOn } from '../components/built-on';
import { LaunchButton } from '../components/launch-button';
import { MergeLoop } from '../components/merge-loop';
import { StockTape } from '../components/stock-tape';
import { RulePlayground } from '../components/rule-playground';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { SkyZone } from '../components/sky-zone';
import stockList from '../lib/stock-list.json';
import { tickerFont } from '../lib/ticker-font';

// The landing page mixes the product-video look (hero and end card straight on the sky) with an app-style
// middle: the sky turns navy and the content sits on cards with real logos and art.

const stats = [
  { value: stockList.length, text: 'tokenized stocks a coin can pair with' },
  { value: '7', text: 'rules that react to the stock market' },
  { value: '1%', text: 'of a trade buys stock for the vault, at the standard fee' },
  { value: '100%', text: 'of supply goes into the pool at launch. no presale' },
];

const versus = [
  ['What the stock does', 'Sits in the pool as the pair', 'Runs the coin’s rules, live'],
  ['Opening bell', 'Nothing happens', 'Fees switch between market hours and after close'],
  ['Red day', 'Nothing happens', 'The vault takes a bigger cut and buys the dip'],
  ['Earnings', 'Just news', 'Beat: 100% payouts for a week. Miss: buyback and burn'],
  ['Holding longer', 'Same as selling day one', 'Diamond Redeem pays up to your full share'],
  ['When you want out', 'Sell into the pool', 'Sell, or redeem your share of the vault’s stock'],
];

export default function HomePage() {
  return (
    <div className="home home-mix">
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <StockTape className={tickerFont.variable} />

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">the stock<br />sets the rules<i className="full-stop" aria-hidden="true" /><span className="sr-only">.</span></h1>
            <p>Launch a coin wired to NVDA, TSLA or any of {stockList.length} tokenized stocks on Base. Market hours, red days and earnings change its fees, payouts and buybacks, automatically.</p>
            <div className="actions">
              <LaunchButton />
              <Link className="button button-white button-large" href="/markets/">see markets</Link>
            </div>
            <PairsWith count={stockList.length} />
          </div>
          <div className="hero-loop"><MergeLoop /></div>
        </section>

        <SkyZone as="div" state="navy" calm={0.7} className="mx-zone">
          <section className="shell mx-section" aria-labelledby="trending-title">
            <SectionHead id="trending-title" title="trending coins." link="all coins" href="/markets/" />
            <TrendingCoins />
            <p className="mx-note">Sample coins.</p>
          </section>

          <section id="rules" className="shell mx-section" aria-labelledby="play-title">
            <SectionHead id="play-title" title="move the market. watch the coin react." />
            <div className="mx-card mx-play">
              <p className="mx-lede">Pick a rule and move the market. Examples use NVIDIA and the default settings.</p>
              <RulePlayground />
            </div>
          </section>

          <section className="shell mx-section" aria-labelledby="vs-title">
            <SectionHead id="vs-title" title="others pair coins with stocks. stooks wires them to the market." />
            <Versus rows={versus} />
          </section>

          <section className="shell mx-section" aria-label="Stooks in numbers">
            <Stats items={stats} />
          </section>
        </SkyZone>

        <section className="end-card" aria-labelledby="end-title">
          <h2 id="end-title" className="end-line">the market closes at 4pm.<br /><span>your coin doesn’t.</span></h2>
          <img src="/assets/stooks.svg" width="1869" height="624" alt="stooks" />
          <BuiltOn />
          <LaunchButton />
        </section>
      </main>
      <SiteFooter end />
    </div>
  );
}
