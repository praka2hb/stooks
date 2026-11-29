import { PageSky } from '../../components/sky-zone';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';
import { StockTape } from '../../components/stock-tape';
import { tickerFont } from '../../lib/ticker-font';

export default function MarketLayout({ children }) {
  return (
    <div className="application-shell">
      <PageSky calm={1} />
      <SiteHeader app />
      <StockTape className={tickerFont.variable} />
      <main id="main" className="app-main" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </div>
  );
}
