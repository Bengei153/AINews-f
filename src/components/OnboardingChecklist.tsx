/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import { useOnboarding } from '../hooks/useOnboarding';

/** The new-member guide on the home page: four short steps, each one a real action on the site. */
export const OnboardingChecklist: React.FC = () => {
  const { isVisible, steps, completedCount, total, isComplete, dismiss } = useOnboarding();
  if (!isVisible) return null;

  const percent = Math.round((completedCount / total) * 100);

  return (
    <section className="onboarding" aria-labelledby="onboarding-title">
      <div className="onboarding__head">
        <div>
          <span className="section-kicker">Quick start</span>
          <h2 id="onboarding-title" className="font-serif">
            {isComplete ? "You're all set" : 'Get the most out of AI Brief'}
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

      <ol className="onboarding__steps">
        {steps.map((step) => (
          <li key={step.id} className={step.done ? 'is-done' : ''}>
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

      {isComplete && (
        <button type="button" className="btn-primary btn-primary--small onboarding__finish" onClick={dismiss}>
          Hide guide
        </button>
      )}
    </section>
  );
};
