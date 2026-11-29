import localFont from 'next/font/local';
import './globals.css';
import { LegacyLinks } from '../components/legacy-links';
import { MarketSky } from '../components/market-sky';
import { skyScript } from '../lib/market-clock';

// Geist, variable weight, self-hosted. Same type as the product video. A licensed Aeonik would sit in front of it in --sans.
const sans = localFont({ src: './fonts/Geist.woff2', weight: '100 900', variable: '--font-sans', display: 'swap' });
export const metadata = {
  title: { default: 'stooks. the stock sets the rules', template: '%s · stooks' },
  description: 'Launch a coin wired to a tokenized stock on Base. Market hours, red days and earnings change its fees, payouts and buybacks automatically.',
  icons: { icon: [{ url: '/assets/mark.svg', type: 'image/svg+xml' }, { url: '/assets/icon.png', sizes: '256x256', type: 'image/png' }], apple: '/assets/apple-icon.png' },
};

export const viewport = { themeColor: '#18a9ff' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sans.variable} data-sky="blue" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: skyScript }} />
        <MarketSky />
        <LegacyLinks />
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
