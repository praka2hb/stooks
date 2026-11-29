// "built on base + uniswap" with each project's official icon (public/assets/brands, from github.com/base/brand-kit
// and github.com/Uniswap/brand-assets). Each name has a soft white glow in the sky behind it, in the page ink like the rest of the line.
export function BaseMark() {
  return <img className="brand-mark" src="/assets/brands/base.svg" alt="" aria-hidden="true" width="1280" height="1280" />;
}

export function BuiltOn({ className = '' }) {
  return (
    <p className={`built-on ${className}`}>
      built on <span className="brands"><span className="brand"><BaseMark />base</span> + <span className="brand"><img className="brand-mark" src="/assets/brands/uniswap.svg" alt="" aria-hidden="true" width="400" height="434" />uniswap</span></span>
    </p>
  );
}
