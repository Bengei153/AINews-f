/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { dismissTip, isTipDismissed } from '../lib/onboarding';

interface PageTipProps {
  /** Stable id: once dismissed, this tip never shows again in this browser (until the guide is replayed). */
  id: string;
  title: string;
  children: React.ReactNode;
}

/** A one-time, dismissible explanation at the top of a page that is not obvious on first sight. */
export const PageTip: React.FC<PageTipProps> = ({ id, title, children }) => {
  const [hidden, setHidden] = useState(() => isTipDismissed(id));
  if (hidden) return null;

  return (
    <aside className="page-tip" role="note">
      <span className="page-tip__icon" aria-hidden="true">
        <Lightbulb className="w-4 h-4" />
      </span>
      <div className="page-tip__copy">
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
      <button
        type="button"
        className="page-tip__close"
        aria-label="Dismiss this tip"
        onClick={() => {
          dismissTip(id);
          setHidden(true);
        }}
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </aside>
  );
};
