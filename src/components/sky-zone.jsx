'use client';

import { useEffect, useRef, useState } from 'react';
import { useSky } from '../lib/sky';

/** True while the element covers the middle of the screen. */
export function useCentred(ref) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '-50% 0px -50% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

/** A section that changes the sky while it is in the middle of the screen. */
export function SkyZone({ state, calm, as: Tag = 'section', children, ...rest }) {
  const ref = useRef(null);
  useSky({ state, calm }, 3, useCentred(ref));
  return <Tag ref={ref} {...rest}>{children}</Tag>;
}

/** Sets the sky for as long as the page is mounted. */
export function PageSky({ state, calm = 1, priority = 0 }) {
  useSky({ state, calm }, priority);
  return null;
}
