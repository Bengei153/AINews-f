/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useSyncExternalStore } from 'react';
import { useAuth } from '../store/authStore';
import {
  ONBOARDING_STEPS,
  dismissOnboarding,
  markOnboardingStep,
  parseOnboarding,
  readOnboardingRaw,
  resetOnboarding,
  subscribeOnboarding,
  OnboardingStepId,
} from '../lib/onboarding';

export const useOnboarding = () => {
  const { user } = useAuth();
  const userId = user?.id;

  // The raw stored string is the snapshot (a primitive, so React can compare it cheaply and never loops).
  const raw = useSyncExternalStore(
    subscribeOnboarding,
    () => readOnboardingRaw(userId),
    () => ''
  );
  const state = useMemo(() => parseOnboarding(raw), [raw]);

  return {
    isSignedIn: !!userId,
    state,
    steps: ONBOARDING_STEPS.map((step) => ({ ...step, done: state.done.includes(step.id) })),
    completedCount: state.done.length,
    total: ONBOARDING_STEPS.length,
    isComplete: state.done.length >= ONBOARDING_STEPS.length,
    // Show the checklist for a signed-in member until they hide it.
    isVisible: !!userId && !state.dismissed,
    markStep: (step: OnboardingStepId) => markOnboardingStep(userId, step),
    dismiss: () => userId && dismissOnboarding(userId),
    reset: () => userId && resetOnboarding(userId),
  };
};
