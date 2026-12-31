import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getArticles } from '../api/articles';
import { getAiTools } from '../api/aiTools';
import { getMyGameProfile } from '../api/gamification';
import { useAuth } from '../store/authStore';

const key = () => `aibrief_today:${new Date().toISOString().slice(0, 10)}`;
const load = (): string[] => {
  try { return JSON.parse(localStorage.getItem(key()) ?? '[]'); } catch { return []; }
};

export const TodayPage: React.FC = () => {
  const { user } = useAuth();
  const [done, setDone] = useState<string[]>(load);
  const story = useQuery({ queryKey: ['today-story'], queryFn: () => getArticles({}) });
  const tools = useQuery({ queryKey: ['today-tool'], queryFn: () => getAiTools(true) });
  const game = useQuery({ queryKey: ['today-game', user?.id], queryFn: getMyGameProfile, enabled: !!user });
  const article = story.data?.items[0];
  const tool = tools.data?.[0];

  const tick = (id: string) => setDone((d) => {
    const next = d.includes(id) ? d : [...d, id];
    try { localStorage.setItem(key(), JSON.stringify(next)); } catch { /* storage blocked */ }
    return next;
  });

  if (story.isLoading || tools.isLoading) return <main className="today"><p role="status">Loading today…</p></main>;
  if (story.isError || tools.isError) return (
    <main className="today">
      <p role="alert">Today’s brief didn’t load.</p>
      <button className="today__action" onClick={() => { story.refetch(); tools.refetch(); }}>Try again</button>
    </main>
  );

  const steps = [
    article && { id: 'story', label: 'Read one story', title: article.title, to: `/articles/${article.slug}` },
    tool && { id: 'tool', label: 'Meet one tool', title: tool.name, to: `/tools/${tool.slug}` },
    tool && { id: 'try', label: 'Challenge', title: `Use ${tool.name} for one real task, then mark it done` },
  ].filter(Boolean) as { id: string; label: string; title: string; to?: string }[];
  const finished = steps.length > 0 && steps.every((s) => done.includes(s.id));

  return (
    <main className="today">
      <h1>Today</h1>
      {game.data && <p>{game.data.currentStreak}-day streak</p>}
      {steps.length === 0 && <p>Nothing new yet. Check back later.</p>}
      <ol className="today__list">
        {steps.map((s) => (
          <li key={s.id} className="today__item">
            <small>{s.label}{done.includes(s.id) ? ' · Done' : ''}</small>
            {s.to ? <Link to={s.to} onClick={() => tick(s.id)}>{s.title}</Link> : <span>{s.title}</span>}
            {!s.to && !done.includes(s.id) && <button className="today__action" onClick={() => tick(s.id)}>Mark done</button>}
          </li>
        ))}
      </ol>
      <p aria-live="polite">{finished ? 'You’re done for today.' : ''}</p>
    </main>
  );
};
