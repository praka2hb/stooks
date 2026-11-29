import Link from 'next/link';
import { PageSky } from '../components/sky-zone';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { StockTape } from '../components/stock-tape';
import { tickerFont } from '../lib/ticker-font';

export default function NotFound() {
  return (
    <div className="application-shell">
      <PageSky state="slate" calm={0.4} priority={4} />
      <SiteHeader />
      <StockTape className={tickerFont.variable} />
      <main id="main" className="app-main lost" tabIndex={-1}>
        <h1>no market here.</h1>
        <p>Open markets to see the coins and stocks on Stooks.</p>
        <Link className="button button-white button-large" href="/markets/">see markets</Link>
      </main>
      <SiteFooter />
    </div>
  );
}
