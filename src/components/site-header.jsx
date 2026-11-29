'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BaseMark } from './built-on';
import { LaunchButton } from './launch-button';
import { Brand } from './market-ui';
import { WalletButton } from './wallet-button';

// One header for every page: type straight on the sky, with a soft blur under it so text can scroll beneath.
export function SiteHeader({ app = false }) {
  const path = usePathname();
  const current = href => (path.startsWith(href) ? 'page' : undefined);
  return (
    <header className={`site-header${app ? ' is-app' : ''}`}>
      <div className="site-header-in">
        <Brand />
        <nav aria-label="Main navigation">
          <Link href="/markets/" aria-current={current('/markets') ?? current('/coin')}>markets</Link>
          {!app && <a href="#rules">rules</a>}
          <Link href="/launch/" aria-current={current('/launch')}>launch</Link>
        </nav>
        <div className="site-header-end">
          {app ? <><span className="chain-label"><BaseMark />base</span><WalletButton /></> : <LaunchButton small />}
        </div>
      </div>
    </header>
  );
}
