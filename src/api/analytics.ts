/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiClient, isDemoMode, simulateNetworkDelay } from './client';

// --- Sending events (every visitor) ----------------------------------------

export type AnalyticsEventKind = 'SiteVisit' | 'ContentView' | 'OutboundClick';
export type AnalyticsContentType = 'Article' | 'Video' | 'Tutorial' | 'Course' | 'Tool' | 'EarnStory' | 'CreatedPage';

const VISITOR_KEY = 'aibrief_visitor_id';
const VISIT_SENT_KEY = 'aibrief_visit_sent';

const makeId = (): string => {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

/**
 * A random id this browser makes up and keeps, so "unique visitors" can be counted for people who are not
 * signed in. No cookie, nothing personal. Cleared storage simply means a new visitor.
 */
export const getVisitorId = (): string => {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const created = makeId();
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return makeId();
  }
};

/** Fire-and-forget: tracking must never slow down or break the page, so failures are swallowed. */
export const trackEvent = (kind: AnalyticsEventKind, contentType?: AnalyticsContentType, contentId?: string): void => {
  if (isDemoMode()) return;
  apiClient
    .post('/analytics/events', { kind, contentType: contentType ?? null, contentId: contentId ?? null, visitorId: getVisitorId() })
    .catch(() => {});
};

/** Once per browser tab session, so moving around the site doesn't count as new visits. */
export const trackSiteVisit = (): void => {
  try {
    if (sessionStorage.getItem(VISIT_SENT_KEY)) return;
    sessionStorage.setItem(VISIT_SENT_KEY, '1');
  } catch {
    /* storage unavailable: the server de-duplicates anyway */
  }
  trackEvent('SiteVisit');
};

// --- Reading the dashboard (admin) -----------------------------------------

export interface AnalyticsDailyPoint {
  date: string; // yyyy-MM-dd (UTC)
  visitors: number;
  views: number;
  signups: number;
}

export interface AnalyticsTotals {
  uniqueVisitors: number;
  pageViews: number;
  newUsers: number;
  totalUsers: number;
  activePremiumUsers: number;
  reactions: number;
  successfulPayments: number;
  revenueNgn: number;
}

export interface TopContent {
  id: string;
  title: string;
  slug: string | null;
  count: number;
}

export interface MarkFunnel {
  startedInRange: number;
  reachedLimitInRange: number;
  startedAllTime: number;
  reachedLimitAllTime: number;
  freeMessageLimit: number;
}

export interface AdminAnalytics {
  days: number;
  from: string;
  trackingStartedOn: string | null;
  totals: AnalyticsTotals;
  daily: AnalyticsDailyPoint[];
  topArticlesByViews: TopContent[];
  topArticlesByReactions: TopContent[];
  topVideosByViews: TopContent[];
  topTutorialsByViews: TopContent[];
  topCoursesByClicks: TopContent[];
  topToolsByClicks: TopContent[];
  mark: MarkFunnel;
}

export const getAdminAnalytics = async (days: number): Promise<AdminAnalytics> => {
  if (isDemoMode()) {
    await simulateNetworkDelay();
    // Demo mode has no server to count anything, so show an obviously-sample shape.
    const daily: AnalyticsDailyPoint[] = Array.from({ length: days }, (_, i) => {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - (days - 1 - i));
      const base = 40 + Math.round(18 * Math.sin(i / 3));
      return { date: d.toISOString().slice(0, 10), visitors: base, views: base * 3, signups: Math.max(0, Math.round(base / 12)) };
    });
    const sample = (label: string, n: number): TopContent[] =>
      Array.from({ length: 5 }, (_, i) => ({ id: `${label}-${i}`, title: `${label} sample ${i + 1}`, slug: null, count: n - i * 7 }));
    return {
      days,
      from: daily[0].date,
      trackingStartedOn: daily[0].date,
      totals: { uniqueVisitors: 812, pageViews: 2410, newUsers: 64, totalUsers: 380, activePremiumUsers: 9, reactions: 143, successfulPayments: 6, revenueNgn: 18000 },
      daily,
      topArticlesByViews: sample('Article', 120),
      topArticlesByReactions: sample('Article', 48),
      topVideosByViews: sample('Video', 90),
      topTutorialsByViews: sample('Tutorial', 60),
      topCoursesByClicks: sample('Course', 40),
      topToolsByClicks: sample('Tool', 55),
      mark: { startedInRange: 22, reachedLimitInRange: 9, startedAllTime: 22, reachedLimitAllTime: 9, freeMessageLimit: 10 },
    };
  }
  const response = await apiClient.get<AdminAnalytics>('/admin/analytics', { params: { days } });
  return response.data;
};
