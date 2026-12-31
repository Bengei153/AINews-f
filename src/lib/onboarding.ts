/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// The new-member guide: a short checklist on the home page, plus small "first visit" tips on the pages that need
// one. It lives in the browser (localStorage), per signed-in user, so it needs no server and a different account
// on the same browser gets its own guide.

export const ONBOARDING_STEPS = [
  { id: 'join', title: 'Create your account', hint: 'Done. You are in.', to: '/' },
  { id: 'read', title: 'Read your first article', hint: 'Open any story. Reading counts the moment the page loads.', to: '/articles' },
  { id: 'tool', title: 'Try an AI tool', hint: 'Visit the Spotlight tool, or browse the directory for your field.', to: '/tools' },
  { id: 'mark', title: 'Chat with Mark', hint: 'Tell Mark what you built. Your first messages are free.', to: '/create' },
  { id: 'save', title: 'Save something for later', hint: 'Bookmark an article so it is waiting in your profile.', to: '/articles' },
  { id: 'app', title: 'Get the Android app', hint: 'Android only for now. iOS is coming soon.', to: '/download' },
] as const;

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]['id'];

export interface OnboardingState {
  done: OnboardingStepId[];
  dismissed: boolean;
}

const EMPTY: OnboardingState = { done: ['join'], dismissed: false };
const EVENT = 'aibrief:onboarding';
const TIP_PREFIX = 'aibrief_tip_';

export const onboardingKey = (userId: string) => `aibrief_onboarding_v1:${userId}`;

const safeGet = (key: string): string => {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
};

const safeSet = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked (private mode): the guide just won't remember its place */
  }
};

export const parseOnboarding = (raw: string): OnboardingState => {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw);
    const known = new Set<string>(ONBOARDING_STEPS.map((s) => s.id));
    return {
      done: ['join', ...(Array.isArray(parsed?.done) ? parsed.done.filter((id: unknown) => typeof id === 'string' && id !== 'join' && known.has(id)) : [])],
      dismissed: parsed?.dismissed === true,
    };
  } catch {
    return EMPTY;
  }
};

const emit = () => window.dispatchEvent(new Event(EVENT));

const update = (userId: string, change: (state: OnboardingState) => OnboardingState) => {
  const next = change(parseOnboarding(safeGet(onboardingKey(userId))));
  safeSet(onboardingKey(userId), JSON.stringify(next));
  emit();
};

/** Ticks a checklist step off. Safe to call as often as you like, and for guests (it does nothing without a user). */
export const markOnboardingStep = (userId: string | undefined, step: OnboardingStepId) => {
  if (!userId) return;
  if (parseOnboarding(safeGet(onboardingKey(userId))).done.includes(step)) return;
  update(userId, (s) => ({ ...s, done: [...s.done, step] }));
};

export const dismissOnboarding = (userId: string) => update(userId, (s) => ({ ...s, dismissed: true }));

/** "Replay the guide": clears the checklist and every first-visit tip. */
export const resetOnboarding = (userId: string) => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(TIP_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
  safeSet(onboardingKey(userId), JSON.stringify(EMPTY));
  emit();
};

export const subscribeOnboarding = (listener: () => void) => {
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
  };
};

export const readOnboardingRaw = (userId: string | undefined) => (userId ? safeGet(onboardingKey(userId)) : '');

export const tipKey = (id: string) => `${TIP_PREFIX}${id}`;
export const isTipDismissed = (id: string) => safeGet(tipKey(id)) === '1';
export const dismissTip = (id: string) => safeSet(tipKey(id), '1');
