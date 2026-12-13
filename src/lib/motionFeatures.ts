/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Motion's animation features, kept in their own file so they load as a separate chunk AFTER the page is
// interactive (see MotionProvider). domAnimation is the small feature set: animate, exit, hover/tap — no layout
// animations, which would add roughly four times the weight.
import { domAnimation } from 'motion/react';

export default domAnimation;
