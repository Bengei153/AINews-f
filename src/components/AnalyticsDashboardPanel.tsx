/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAdminAnalytics, AnalyticsDailyPoint, TopContent } from '../api/analytics';
import { Loader2, RefreshCw } from 'lucide-react';

const RANGES = [7, 30, 90] as const;

const formatDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
};

const number = (n: number) => n.toLocaleString();

// --- Line chart -------------------------------------------------------------

interface LineChartProps {
  data: AnalyticsDailyPoint[];
  series: { key: 'visitors' | 'views' | 'signups'; label: string; className: string }[];
}

// A small hand-drawn SVG chart: no chart library to install, and it follows the light/dark theme through CSS.
const LineChart: React.FC<LineChartProps> = ({ data, series }) => {
  const W = 720;
  const H = 260;
  const pad = { top: 16, right: 16, bottom: 32, left: 44 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => d[s.key])));
  // Round the top of the scale up to a tidy number so the gridlines read cleanly.
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const niceMax = Math.ceil(max / magnitude) * magnitude;

  const x = (i: number) => pad.left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.top + innerH - (v / niceMax) * innerH;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));
  const labelIdx = data.length <= 1 ? [0] : [0, Math.floor((data.length - 1) / 2), data.length - 1];

  return (
    <svg className="analytics-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily ${series.map((s) => s.label).join(' and ')}`}>
      {ticks.map((t) => (
        <g key={t}>
          <line className="analytics-chart__grid" x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} />
          <text className="analytics-chart__tick" x={pad.left - 8} y={y(t) + 4} textAnchor="end">
            {number(t)}
          </text>
        </g>
      ))}

      {labelIdx.map((i) => (
        <text key={i} className="analytics-chart__tick" x={x(i)} y={H - 10} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
          {formatDay(data[i].date)}
        </text>
      ))}

      {series.map((s) => (
        <polyline
          key={s.key}
          className={`analytics-chart__line ${s.className}`}
          fill="none"
          points={data.map((d, i) => `${x(i).toFixed(1)},${y(d[s.key]).toFixed(1)}`).join(' ')}
        />
      ))}

      {/* One invisible column per day carries the hover/tap tooltip with the exact numbers. */}
      {data.map((d, i) => {
        const colW = innerW / Math.max(1, data.length - 1);
        return (
          <rect key={d.date} className="analytics-chart__hit" x={x(i) - colW / 2} y={pad.top} width={colW} height={innerH}>
            <title>{`${formatDay(d.date)}: ${series.map((s) => `${number(d[s.key])} ${s.label.toLowerCase()}`).join(', ')}`}</title>
          </rect>
        );
      })}
    </svg>
  );
};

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

const Stat: React.FC<{ label: string; value: string; note?: string }> = ({ label, value, note }) => (
  <div className="analytics-stat">
    <span className="analytics-stat__label">{label}</span>
    <strong className="analytics-stat__value">{value}</strong>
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
            <Stat label="Unique visitors" value={number(data.totals.uniqueVisitors)} note={`last ${data.days} days`} />
            <Stat label="Page views" value={number(data.totals.pageViews)} note="articles, videos, guides" />
            <Stat label="New members" value={number(data.totals.newUsers)} note={`${number(data.totals.totalUsers)} in total`} />
            <Stat label="Reactions" value={number(data.totals.reactions)} note="on articles" />
            <Stat label="Premium members" value={number(data.totals.activePremiumUsers)} note="active now" />
            <Stat
              label="Revenue"
              value={`₦${number(Math.round(data.totals.revenueNgn))}`}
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
            <LineChart
              data={data.daily}
              series={[
                { key: 'visitors', label: 'Visitors', className: 'analytics-chart__line--visitors' },
                { key: 'views', label: 'Page views', className: 'analytics-chart__line--views' },
              ]}
            />
          </section>

          <section className="analytics-card">
            <div className="analytics-card__row">
              <h3 className="analytics-card__title">New members per day</h3>
            </div>
            <LineChart data={data.daily} series={[{ key: 'signups', label: 'New members', className: 'analytics-chart__line--signups' }]} />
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
