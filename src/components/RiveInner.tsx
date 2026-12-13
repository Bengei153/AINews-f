/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useRive } from '@rive-app/react-canvas-lite';

interface RiveInnerProps {
  src: string;
  stateMachine?: string;
  onError: () => void;
}

// Kept in its own file so the Rive runtime (a WebAssembly player) is a separate download, fetched only when needed.
const RiveInner: React.FC<RiveInnerProps> = ({ src, stateMachine, onError }) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    onLoadError: onError,
  });
  return <RiveComponent />;
};

export default RiveInner;
