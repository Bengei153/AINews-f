/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, ChevronDown, LogOut, ShieldAlert, Sliders } from 'lucide-react';
import { MenuPopover, preloadMenuPopover } from './MenuPopoverLazy';
import { useDismiss } from './useDismiss';

interface AccountMenuProps {
  fullName: string;
  role: string;
  isAdmin: boolean;
  onSignOut: () => void;
}

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';

/**
 * One compact button in the header that holds everything personal: bookmarks, interests, the admin area and —
 * always one click away and clearly labelled — Sign out. This replaces five separate controls that used to
 * crowd the right side of the header and pushed Sign out off-screen.
 */
export const AccountMenu: React.FC<AccountMenuProps> = ({ fullName, role, isAdmin, onSignOut }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, containerRef, close);
  useEffect(() => { setOpen(false); }, [location.pathname]);

  // Escape (handled by useDismiss) closes the menu; give focus back to the button so keyboard users keep their place.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) triggerRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  return (
    <div className="account-menu" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="account-menu__trigger"
        onPointerEnter={preloadMenuPopover}
        onFocus={preloadMenuPopover}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="account-menu-panel"
        aria-label={`Account menu for ${fullName}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="account-menu__avatar" aria-hidden="true">{initialsOf(fullName)}</span>
        <ChevronDown className={`account-menu__chevron ${open ? 'is-open' : ''}`} aria-hidden="true" />
      </button>

      <MenuPopover open={open} onClose={close} id="account-menu-panel" label="Account">
        <div className="menu-head">
          <span className="account-menu__avatar account-menu__avatar--large" aria-hidden="true">{initialsOf(fullName)}</span>
          <div className="menu-head__text">
            <strong title={fullName}>{fullName}</strong>
            <span>{role}</span>
          </div>
        </div>

        <div className="menu-list">
          <Link to="/bookmarks" role="menuitem" className="menu-item" onClick={close}>
            <Bookmark aria-hidden="true" /> Bookmarks
          </Link>
          <Link to="/settings" role="menuitem" className="menu-item" onClick={close}>
            <Sliders aria-hidden="true" /> Interests &amp; settings
          </Link>
          {isAdmin && (
            <Link to="/admin" role="menuitem" className="menu-item" id="admin-dashboard-btn" onClick={close}>
              <ShieldAlert aria-hidden="true" /> Admin area
            </Link>
          )}
        </div>

        <div className="menu-list menu-list--footer">
          <button
            type="button"
            role="menuitem"
            className="menu-item menu-item--danger"
            onClick={() => {
              close();
              onSignOut();
            }}
          >
            <LogOut aria-hidden="true" /> Sign out
          </button>
        </div>
      </MenuPopover>
    </div>
  );
};
