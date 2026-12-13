/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useState } from 'react';

// The glass menu (and Motion with it) is fetched only when someone is about to use a menu, so it adds nothing to the
// first page load. Hovering or focusing a menu button starts the download early; clicking is then instant.
const LoadedMenuPopover = React.lazy(() => import('./MenuPopover'));

export const preloadMenuPopover = () => {
  void import('./MenuPopover');
  void import('../../lib/motionFeatures');
};

interface MenuPopoverProps {
  open: boolean;
  onClose: () => void;
  id: string;
  label: string;
  align?: 'start' | 'end';
  children: React.ReactNode;
}

export const MenuPopover: React.FC<MenuPopoverProps> = (props) => {
  // Once opened, stay mounted so the closing animation can play.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (props.open) setArmed(true);
  }, [props.open]);

  if (!armed) return null;
  return (
    <Suspense fallback={null}>
      <LoadedMenuPopover {...props} />
    </Suspense>
  );
};
