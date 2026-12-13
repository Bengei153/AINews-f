/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, m } from 'motion/react';
import { LiquidGlass } from '../glass/LiquidGlass';

interface MenuPopoverProps {
  open: boolean;
  onClose: () => void;
  id: string;
  label: string;
  align?: 'start' | 'end';
  children: React.ReactNode;
}

const ITEM = '[role="menuitem"]:not([disabled])';

/**
 * The floating glass panel behind the account and "More" menus. Handles the keyboard the way a menu should:
 * focus moves to the first item on open, arrow keys move between items, Escape closes (the trigger gets focus back).
 */
// Motion's animation features download as a separate chunk the first time a menu is used, never on page load.
const loadFeatures = () => import('../../lib/motionFeatures').then((mod) => mod.default);

const MenuPopoverInner: React.FC<MenuPopoverProps> = ({ open, onClose, id, label, align = 'end', children }) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Wait a frame so the panel is in the DOM before moving focus into it.
    const frame = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(ITEM)?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(ITEM) ?? []);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    } else if (event.key === 'Tab') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          id={id}
          role="menu"
          aria-label={label}
          className={`menu-pop menu-pop--${align}`}
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } }}
          transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.7 }}
          onKeyDown={onKeyDown}
        >
          <LiquidGlass className="menu-pop__glass" refraction>
            {children}
          </LiquidGlass>
        </m.div>
      )}
    </AnimatePresence>
  );
};

// This whole file is loaded on demand (see MenuPopoverLazy). `strict` makes any use of the heavy full `motion`
// component a development error; "user" honours the operating system's "reduce motion" setting.
export default function MenuPopover(props: MenuPopoverProps) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <MenuPopoverInner {...props} />
      </MotionConfig>
    </LazyMotion>
  );
}
