/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { curveMonotoneX } from 'd3-shape';
import { getAdminAnalytics, TopContent } from '../api/analytics';
import { AreaChart, Area, BarChart, Bar, BarXAxis, Grid, XAxis, ChartTooltip } from '../vendor/bklit';
import CountUp from './reactbits/CountUp';
import { Loader2, RefreshCw } from 'lucide-react';

const RANGES = [7, 30, 90] as const;

const formatDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
};

const number = (n: number) => n.toLocaleString();

// --- Top-N list -------------------------------------------------------------

interface TopListProps {
  title: string;
  unit: string;
  rows: TopContent[];
  basePath?: string;
}

const TopList: React.FC<TopListProps> = ({ title, unit, rows, basePath }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="analytics-card">
      <h3 className="analytics-card__title">{title}</h3>
      {rows.length === 0 ? (
        <p className="analytics-empty">Nothing recorded for this period yet.</p>
      ) : (
        <ol className="analytics-top">
          {rows.map((row) => (
            <li key={row.id}>
              <div className="analytics-top__label">
                {basePath && row.slug ? (
                  <Link to={`${basePath}/${row.slug}`} className="analytics-top__link">
                    {row.title}
                  </Link>
                ) : (
                  <span>{row.title}</span>
                )}
                <span className="analytics-top__count">
                  {number(row.count)} <small>{unit}</small>
                </span>
              </div>
              <div className="analytics-top__bar" aria-hidden="true">
                <span style={{ width: `${Math.max(3, (row.count / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

const Stat: React.FC<{ label: string; value: number; prefix?: string; note?: string }> = ({ label, value, prefix, note }) => (
  <div className="analytics-stat">
    <span className="analytics-stat__label">{label}</span>
    <strong className="analytics-stat__value">
      {/* React Bits CountUp: the number counts up once when it scrolls into view (and respects reduced motion). */}
      <CountUp to={value} prefix={prefix} separator="," duration={1.1} trigger="view" />
    </strong>
    {note && <span className="analytics-stat__note">{note}</span>}
  </div>
);

// --- Panel ------------------------------------------------------------------

export const AnalyticsDashboardPanel: React.FC = () => {
  const [days, setDays] = useState<number>(30);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['admin-analytics', days],
    queryFn: () => getAdminAnalytics(days),
    staleTime: 60_000,
  });

  // Bklit wants real Dates for time axes, and short text labels for the bars.
  const trafficData = useMemo(
    () => (data?.daily ?? []).map((d) => ({ date: new Date(`${d.date}T00:00:00Z`), visitors: d.visitors, views: d.views })),
    [data]
  );
  const signupData = useMemo(
    () => (data?.daily ?? []).map((d) => ({ label: new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' }), signups: d.signups })),
    [data]
  );

  return (
    <div className="analytics">
      <div className="analytics__head">
        <div>
          <h2 className="font-serif">Analytics</h2>
          <p>How people are using AI Brief. Days are counted in UTC (Lagos is one hour ahead).</p>
        </div>
        <div className="analytics__controls">
          <div className="analytics__range" role="group" aria-label="Time range">
            {RANGES.map((r) => (
              <button key={r} type="button" className={r === days ? 'is-active' : ''} aria-pressed={r === days} onClick={() => setDays(r)}>
                {r} days
              </button>
            ))}
          </div>
          <button type="button" className="btn-secondary btn-secondary--small" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="analytics-empty" role="status">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Loading the numbers…
        </div>
      )}

      {isError && (
        <div className="analytics-empty" role="alert">
          The analytics could not load. If you just deployed, make sure the database migration has been applied.
        </div>
      )}

      {data && (
        <>
          <p className="analytics__notice">
            {data.trackingStartedOn
              ? `Tracking began on ${new Date(data.trackingStartedOn).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}. Earlier traffic can't be recovered, so the graphs fill in from that day.`
              : 'Nothing has been recorded yet. Visits and views appear here as soon as people use the site.'}
          </p>

          <div className="analytics-stats">
            <Stat label="Unique visitors" value={data.totals.uniqueVisitors} note={`last ${data.days} days`} />
            <Stat label="Page views" value={data.totals.pageViews} note="articles, videos, guides" />
            <Stat label="New members" value={data.totals.newUsers} note={`${number(data.totals.totalUsers)} in total`} />
            <Stat label="Reactions" value={data.totals.reactions} note="on articles" />
            <Stat label="Premium members" value={data.totals.activePremiumUsers} note="active now" />
            <Stat
              label="Revenue"
              value={Math.round(data.totals.revenueNgn)}
              prefix="₦"
              note={`${number(data.totals.successfulPayments)} successful payment${data.totals.successfulPayments === 1 ? '' : 's'}`}
            />
          </div>

          <section className="analytics-card">
            <div className="analytics-card__row">
              <h3 className="analytics-card__title">Visitors and page views per day</h3>
              <div className="analytics-legend">
                <span className="analytics-legend__item analytics-legend__item--visitors">Visitors</span>
                <span className="analytics-legend__item analytics-legend__item--views">Page views</span>
              </div>
            </div>
            <div className="analytics-chart-box">
              <AreaChart data={trafficData} xDataKey="date" aspectRatio="3.2 / 1" animationDuration={900}>
                <Grid horizontal />
                <Area dataKey="views" curve={curveMonotoneX} stroke="var(--chart-line-secondary)" fill="var(--chart-line-secondary)" fillOpacity={0.22} strokeWidth={2} />
                <Area dataKey="visitors" curve={curveMonotoneX} strokeWidth={2.5} fillOpacity={0.3} />
                <XAxis />
                <ChartTooltip />
              </AreaChart>
            </div>
          </section>

          <section className="analytics-card">
            <div className="analytics-card__row">
              <h3 className="analytics-card__title">New members per day</h3>
            </div>
            <div className="analytics-chart-box">
              <BarChart data={signupData} xDataKey="label" aspectRatio="4 / 1">
                <Grid horizontal />
                <Bar dataKey="signups" fill="var(--chart-line-primary)" lineCap="round" />
                <BarXAxis />
                <ChartTooltip />
              </BarChart>
            </div>
          </section>

          <div className="analytics-grid">
            <TopList title="Most viewed articles" unit="views" rows={data.topArticlesByViews} basePath="/articles" />
            <TopList title="Most liked articles" unit="reactions" rows={data.topArticlesByReactions} basePath="/articles" />
            <TopList title="Most watched videos" unit="views" rows={data.topVideosByViews} basePath="/videos" />
            <TopList title="Most read guides" unit="views" rows={data.topTutorialsByViews} basePath="/tutorials" />
            <TopList title="Courses people clicked through to" unit="clicks" rows={data.topCoursesByClicks} />
            <TopList title="Tools people visited" unit="clicks" rows={data.topToolsByClicks} />
          </div>

          <section className="analytics-card">
            <h3 className="analytics-card__title">Mark free taster</h3>
            <div className="analytics-funnel">
              <div>
                <strong>{number(data.mark.startedInRange)}</strong>
                <span>tried Mark ({number(data.mark.startedAllTime)} all time)</span>
              </div>
              <div>
                <strong>{number(data.mark.reachedLimitInRange)}</strong>
                <span>
                  used all {data.mark.freeMessageLimit} free messages ({number(data.mark.reachedLimitAllTime)} all time)
                </span>
              </div>
              <div>
                <strong>{number(data.totals.activePremiumUsers)}</strong>
                <span>Premium members now</span>
              </div>
            </div>
            <p className="analytics-card__foot">
              People who reach the limit are the ones shown the upgrade. If many use all their messages but Premium doesn't grow, the free
              messages are enough (lower the limit) or the upgrade step needs work.
            </p>
          </section>

          <p className="analytics__notice">
            Likes are every kind of article reaction. Videos, guides and courses have no like button, so they are ranked by views (courses and tools by
            clicks through to the other site).
          </p>
        </>
      )}
    </div>
  );
};
