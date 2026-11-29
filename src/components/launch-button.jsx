import Link from 'next/link';

/**
 * "launch a coin": a flat pink sticker like the logo's letters with a white outline, and the stooks mark that
 * swings on its hook on hover (styles in globals.css, .button-launch).
 */
export function LaunchButton({ small = false, className = '' }) {
  return (
    <Link className={`button button-launch${small ? ' is-small' : ''} ${className}`} href="/launch/">
      <span className="launch-coin" aria-hidden="true"><img src="/assets/mark.svg" alt="" width="506" height="520" /></span>
      <span className="launch-label">launch a coin</span>
    </Link>
  );
}
