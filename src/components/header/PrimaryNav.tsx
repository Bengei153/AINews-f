/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Banknote, ChevronDown, Smartphone } from 'lucide-react';
import { MenuPopover, preloadMenuPopover } from './MenuPopoverLazy';
import { useDismiss } from './useDismiss';

export interface PrimaryNavItem {
  to: string;
  label: string;
  active: boolean;
}

const MORE_ITEMS = [
  { to: '/make-money', label: 'Make Money', hint: 'Real ways people earn with AI', icon: Banknote },
  { to: '/benchmarks', label: 'Benchmarks', hint: 'How the top AI models compare', icon: BarChart3 },
  { to: '/download', label: 'Android app', hint: 'Android only. iOS coming soon', icon: Smartphone },
];

/**
 * The main navigation as a glass capsule. The highlight under the current page slides between links with a
 * CSS transition (cheap: a transform and a width, nothing measured while animating).
 * Five links stay visible; the rest live under "More", so the bar never overflows on a smaller desktop.
 */
export const PrimaryNav: React.FC<{ items: PrimaryNavItem[] }> = ({ items }) => {
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);
  const location = useLocation();

  const moreActive = MORE_ITEMS.some((item) => location.pathname.startsWith(item.to));
  const closeMore = useCallback(() => setMoreOpen(false), []);
  useDismiss(moreOpen, moreRef, closeMore);
  useEffect(() => { setMoreOpen(false); }, [location.pathname]);

  const measure = useCallback(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    setIndicator(active ? { x: active.offsetLeft, w: active.offsetWidth } : null);
  }, []);

  // Re-measure when the page changes, and whenever the capsule's size changes (fonts loading, window resizing).
  useLayoutEffect(measure, [measure, location.pathname]);
  useEffect(() => {
    if (!navRef.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(navRef.current);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <nav ref={navRef} className="pnav" aria-label="Primary navigation" data-ready={indicator ? 'true' : 'false'}>
      <span
        className="pnav__indicator"
        aria-hidden="true"
        style={indicator ? ({ '--x': `${indicator.x}px`, '--w': `${indicator.w}px` } as React.CSSProperties) : undefined}
      />

      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="pnav__link"
          data-active={item.active}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </Link>
      ))}

      <div className="pnav__more" ref={moreRef}>
        <button
          type="button"
          className="pnav__link pnav__link--button"
        onPointerEnter={preloadMenuPopover}
        onFocus={preloadMenuPopover}
          data-active={moreActive}
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          aria-controls="nav-more-panel"
          onClick={() => setMoreOpen((value) => !value)}
        >
          More
          <ChevronDown className={`pnav__chevron ${moreOpen ? 'is-open' : ''}`} aria-hidden="true" />
        </button>

        <MenuPopover open={moreOpen} onClose={closeMore} id="nav-more-panel" label="More sections" align="start">
          <div className="menu-list">
            {MORE_ITEMS.map(({ to, label, hint, icon: Icon }) => (
              <Link key={to} to={to} role="menuitem" className="menu-item menu-item--rich" onClick={closeMore}>
                <Icon aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
              </Link>
            ))}
          </div>
        </MenuPopover>
      </div>
    </nav>
  );
};
