import Link from 'next/link';
import { BellStatus } from './bell-clock';
import { BuiltOn } from './built-on';

export function SiteFooter({ end = false }) {
  return (
    <footer className={`site-footer${end ? ' site-footer-end' : ''}`}>
      <BellStatus />
      <nav aria-label="Footer">
        <Link href="/markets/">markets</Link>
        <Link href="/launch/">launch a coin</Link>
        <Link href="/#rules">rules</Link>
      </nav>
      {/* the home page's end card already says it, big, right above */}
      {!end && <BuiltOn />}
    </footer>
  );
}
