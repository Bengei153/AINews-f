import { Link } from 'react-router-dom';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AITool } from '../types/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Star, Award, DollarSign, Sparkles, Loader2 } from 'lucide-react';
import { setFeaturedTool } from '../api/aiTools';
import { trackEvent } from '../api/analytics';
import { useAuth } from '../store/authStore';
import { useOnboarding } from '../hooks/useOnboarding';

/** How long a hand-picked spotlight stays before the daily rotation may replace it. */
const SPOTLIGHT_DAYS = 3;

interface ToolCardProps {
  tool: AITool;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  const tagsList = tool.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
  // A logo URL can go stale (image host change, deleted upload); fall back to the
  // sparkle placeholder instead of showing a broken-image icon.
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = Boolean(tool.logoUrl) && !logoFailed;

  // Admins can put any tool in the spotlight straight from its card.
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { markStep } = useOnboarding();
  const spotlightMutation = useMutation({
    mutationFn: () => setFeaturedTool(tool.id, SPOTLIGHT_DAYS),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-tools'] });
      queryClient.invalidateQueries({ queryKey: ['featured-tools'] });
    },
  });
  const canSpotlight = user?.role === 'Admin' && !tool.isFeaturedToday;

  return (
    <div
      className={`tool-card editorial-card ${tool.isFeaturedToday ? 'tool-card--featured' : ''}`}
      id={`tool-card-${tool.id}`}
    >
      {tool.isFeaturedToday && (
        <div className="tool-card__spotlight">
          <Award className="w-3.5 h-3.5" />
          Spotlight
        </div>
      )}

      <div className="tool-card__body">
        <div className="tool-card__header">
          <div className="tool-card__identity">
            {showLogo && (
              <img loading="lazy" decoding="async"
                src={tool.logoUrl ?? undefined}
                alt={`${tool.name} logo`}
                className="tool-card__logo"
                onError={() => setLogoFailed(true)}
              />
            )}
            {!showLogo && (
              <div className="tool-card__logo tool-card__logo--fallback" aria-hidden="true">
                <Sparkles className="w-4 h-4" />
              </div>
            )}
            <div>
              <h3 className="tool-card__title font-serif">
                {tool.name}
              </h3>

              {/* Newly discovered tools start unrated (0). Showing "0.0" stars would read as a bad review. */}
              {tool.rating > 0 && (
                <div className="tool-card__rating">
                  <Star className="w-3.5 h-3.5" />
                  <span>{tool.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="tool-card__description">
          {tool.description}
        </p>

        <div className="tool-card__tags">
          {tagsList.map((tag) => (
            <span
              key={tag}
              className="tool-card__tag"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="tool-card__footer">
        <div className="tool-card__price">
          <DollarSign className="w-3.5 h-3.5" />
          <span>{tool.pricing}</span>
        </div>

        {tool.isFeaturedToday || (tool as any).affiliateUrl || (tool as any).details ? (
          <Link to={`/tools/${tool.slug}`} className="tool-card__link"><span>Explore</span></Link>
        ) : (
        <a
          href={tool.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="tool-card__link"
          onClick={() => {
            trackEvent('OutboundClick', 'Tool', tool.id);
            markStep('tool');
          }}
        >
          <span>Visit</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        )}
      </div>

      {canSpotlight && (
        <div className="tool-card__admin">
          <button
            type="button"
            className="btn-secondary btn-secondary--small"
            onClick={() => spotlightMutation.mutate()}
            disabled={spotlightMutation.isPending}
            title={`Feature this tool on the home page for ${SPOTLIGHT_DAYS} days`}
          >
            {spotlightMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Award className="w-3.5 h-3.5" aria-hidden="true" />}
            Spotlight for {SPOTLIGHT_DAYS} days
          </button>
          {spotlightMutation.isError && <span className="tool-card__admin-error" role="alert">Could not spotlight this tool.</span>}
        </div>
      )}
    </div>
  );
};
