/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useRef, useState } from 'react';

const RiveInner = React.lazy(() => import('./RiveInner'));

interface RiveSlotProps {
  /** URL of a .riv file (for example /rive/celebrate.riv in the public folder). With no src the slot shows only `fallback`. */
  src?: string;
  stateMachine?: string;
  className?: string;
  /** Shown when there is no file, while it loads, if it fails to load, or when the visitor asked for reduced motion. */
  fallback?: React.ReactNode;
}

/**
 * A place for a Rive animation. It is deliberately inert by default:
 *  - no `src`            -> nothing is downloaded at all;
 *  - reduced motion      -> the static fallback is shown instead;
 *  - otherwise the Rive player and the file are fetched only once the slot scrolls into view.
 */
export const RiveSlot: React.FC<RiveSlotProps> = ({ src, stateMachine, className, fallback = null }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!src || reduced || !ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [src, reduced]);

  if (!src || reduced || failed) return <>{fallback}</>;

  return (
    <div ref={ref} className={className}>
      {visible ? (
        <Suspense fallback={fallback}>
          <RiveInner src={src} stateMachine={stateMachine} onError={() => setFailed(true)} />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
};
