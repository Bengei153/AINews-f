/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Sparkles } from 'lucide-react';

interface MarkTasterBannerProps {
  left: number;
  limit: number;
}

/** The thin strip above Mark's chat for someone on the free taster: what they have left, and the way to more. */
export const MarkTasterBanner: React.FC<MarkTasterBannerProps> = ({ left, limit }) => (
  <div className="mark-taster" role="status">
    <span className="mark-taster__text">
      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
      <strong>
        {left} of {limit}
      </strong>{' '}
      free messages left
    </span>
    <Link to="/premium" className="mark-taster__link">
      Go Premium
    </Link>
  </div>
);

/** Shown the moment Mark is ready to build: the conversation was free, the build is the Premium part. */
export const MarkBuildUpsell: React.FC = () => (
  <div className="mark-upsell" role="note">
    <span className="mark-upsell__icon" aria-hidden="true">
      <Lock className="w-4 h-4" />
    </span>
    <div>
      <strong>Mark is ready to build this.</strong>
      <p>Building and publishing your page is part of Premium. Your details are saved, so nothing is lost.</p>
      <Link to="/premium" className="btn-primary btn-primary--small">
        Upgrade to build
      </Link>
    </div>
  </div>
);
