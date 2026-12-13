/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Adapted from KokonutUI's LiquidGlassCard / GlassFilter (MIT, (c) 2025 kokonutUI): the inset rim-light layer and
 * the SVG displacement filter are theirs. Rewritten for plain CSS (this project has no Tailwind) and made
 * opt-in per surface.
 */

import React, { useId } from 'react';

interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Adds real refraction (an SVG displacement filter that bends what is behind the glass). It only renders in
   * Chromium and it costs paint time, so use it on SMALL surfaces that appear briefly (menus, cards), never on
   * something always on screen. Everywhere else the glass is a plain, cheap blur.
   */
  refraction?: boolean;
  /** Strength of the bend when `refraction` is on. */
  refractionScale?: number;
}

const supportsRefraction = (): boolean => {
  try {
    return typeof CSS !== 'undefined' && CSS.supports('backdrop-filter', 'url(#probe)');
  } catch {
    return false;
  }
};

export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(
  ({ refraction = false, refractionScale = 30, className = '', children, ...rest }, ref) => {
    const filterId = `lg-${useId().replace(/:/g, '')}`;
    const refract = refraction && supportsRefraction();

    return (
      <div ref={ref} className={`liquid-glass ${refract ? 'liquid-glass--refract' : ''} ${className}`} {...rest}>
        <span className="liquid-glass__rim" aria-hidden="true" />
        {refract && (
          <>
            <span className="liquid-glass__bend" aria-hidden="true" style={{ backdropFilter: `url("#${filterId}")` }} />
            <svg aria-hidden="true" focusable="false" className="liquid-glass__defs">
              <defs>
                <filter id={filterId} colorInterpolationFilters="sRGB" x="-50%" y="-50%" width="200%" height="200%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="1" seed="1" result="noise" />
                  <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
                  <feDisplacementMap in="SourceGraphic" in2="softNoise" scale={refractionScale} xChannelSelector="R" yChannelSelector="B" result="bent" />
                  <feGaussianBlur in="bent" stdDeviation="4" />
                </filter>
              </defs>
            </svg>
          </>
        )}
        <div className="liquid-glass__content">{children}</div>
      </div>
    );
  }
);
LiquidGlass.displayName = 'LiquidGlass';
