/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import { useOnboarding } from '../hooks/useOnboarding';
import ShinyText from './reactbits/ShinyText';
import { RiveSlot } from './RiveSlot';

// Optional Rive celebration for finishing the guide. Set VITE_RIVE_CELEBRATION_URL (for example /rive/celebrate.riv)
// once you have a .riv file; until then nothing is downloaded.
const CELEBRATION_RIV = import.meta.env.VITE_RIVE_CELEBRATION_URL as string | undefined;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ShinyText paints through a canvas, so it needs real colours (it cannot read CSS variables).
const shinyColors = () =>
  document.documentElement.dataset.theme === 'dark'
    ? { color: '#e8efe9', shineColor: '#6ee7c3' }
    : { color: '#14332a', shineColor: '#16b38e' };

/** The new-member guide on the home page: four short steps, each one a real action on the site. */
export const OnboardingChecklist: React.FC = () => {
  const { isVisible, steps, completedCount, total, isComplete, dismiss } = useOnboarding();
  const cardRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const seenDone = useRef<Set<string> | null>(null);
  const wasComplete = useRef(isComplete);

  // Anime.js: the steps glide in one after another when the guide first appears. It is loaded on demand, so it
  // costs nothing on pages without the guide, and it is skipped entirely when the visitor asked for reduced motion.
  useEffect(() => {
    if (!isVisible || prefersReducedMotion() || !listRef.current) return;
    let cancelled = false;
    import('animejs').then(({ animate, stagger }) => {
      if (cancelled || !listRef.current) return;
      animate(listRef.current.querySelectorAll('li'), {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 520,
        delay: stagger(70),
        ease: 'out(3)',
      });
    });
    return () => {
      cancelled = true;
    };
  }, [isVisible]);

  // A little pop on a tick the moment its step is completed, and a soft pulse of the card when all four are done.
  useEffect(() => {
    const done = new Set(steps.filter((step) => step.done).map((step) => step.id as string));
    const previous = seenDone.current;
    seenDone.current = done;
    if (previous === null || prefersReducedMotion()) {
      wasComplete.current = isComplete;
      return;
    }
    const newlyDone = [...done].filter((id) => !previous.has(id));
    const justCompleted = isComplete && !wasComplete.current;
    wasComplete.current = isComplete;
    if (newlyDone.length === 0 && !justCompleted) return;

    import('animejs').then(({ animate }) => {
      newlyDone.forEach((id) => {
        const tick = listRef.current?.querySelector(`[data-step="${id}"] .onboarding__tick`);
        if (tick) animate(tick, { scale: [0.5, 1.25, 1], duration: 520, ease: 'out(3)' });
      });
      if (justCompleted && cardRef.current) animate(cardRef.current, { scale: [1, 1.012, 1], duration: 700, ease: 'out(3)' });
    });
  }, [steps, isComplete]);

  if (!isVisible) return null;

  const percent = Math.round((completedCount / total) * 100);

  return (
    <section ref={cardRef} className="onboarding" aria-labelledby="onboarding-title">
      <div className="onboarding__head">
        <div>
          <span className="section-kicker">Quick start</span>
          <h2 id="onboarding-title" className="font-serif">
            {isComplete ? <ShinyText text="You're all set" speed={2.4} trigger="view" {...shinyColors()} /> : 'Get the most out of AI Brief'}
          </h2>
          <p>
            {isComplete
              ? 'You have tried everything that matters. Hide this guide whenever you like; you can replay it from Settings.'
              : 'Four small steps. Each one takes about a minute, and you can skip any of them.'}
          </p>
        </div>
        <button type="button" className="onboarding__close" onClick={dismiss} aria-label="Hide the quick start guide">
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="onboarding__progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completedCount} aria-label="Quick start progress">
        <span style={{ width: `${percent}%` }} />
      </div>

      <ol ref={listRef} className="onboarding__steps">
        {steps.map((step) => (
          <li key={step.id} data-step={step.id} className={step.done ? 'is-done' : ''}>
            <span className="onboarding__tick" aria-hidden="true">
              {step.done && <Check className="w-3.5 h-3.5" />}
            </span>
            <div className="onboarding__copy">
              <strong>{step.title}</strong>
              <span>{step.hint}</span>
            </div>
            {step.done ? (
              <span className="onboarding__state">Done</span>
            ) : (
              <Link to={step.to} className="onboarding__go">
                Go <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ol>

      {isComplete && <RiveSlot src={CELEBRATION_RIV} className="onboarding__rive" />}

      {isComplete && (
        <button type="button" className="btn-primary btn-primary--small onboarding__finish" onClick={dismiss}>
          Hide guide
        </button>
      )}
    </section>
  );
};
