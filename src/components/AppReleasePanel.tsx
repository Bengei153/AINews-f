import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getDownloadStats, publishRelease } from '../api/appReleases';

const field = 'w-full rounded-lg border border-stone-300 bg-white text-stone-900 px-3 py-2 text-sm';

export const AppReleasePanel = () => {
  const client = useQueryClient();
  const { data, isError } = useQuery({ queryKey: ['app-stats'], queryFn: getDownloadStats });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setMessage('');
    try {
      await publishRelease(new FormData(form));
      form.reset(); setMessage('Release published.');
      client.invalidateQueries({ queryKey: ['app-stats'] });
      client.invalidateQueries({ queryKey: ['app-release'] });
    } catch (error: any) {
      setMessage(error?.response?.data?.message ?? error?.message ?? 'Upload failed. Try again.');
    } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={submit} className="grid gap-3 content-start rounded-xl border border-stone-200 bg-white p-5 text-stone-900">
        <h2 className="text-lg font-bold">Publish a release</h2>
        <label className="text-sm">APK file (up to 60 MB)<input className={field} type="file" name="file" accept=".apk" required /></label>
        <label className="text-sm">Version name<input className={field} name="versionName" placeholder="1.1.0" required /></label>
        <label className="text-sm">Version code<input className={field} name="versionCode" type="number" min="1" required /></label>
        <label className="text-sm">What’s new<textarea className={field} name="notes" rows={3} /></label>
        <button disabled={busy} className="rounded-lg bg-stone-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? 'Uploading…' : 'Publish release'}</button>
        <p role="status" className="text-sm">{message}</p>
      </form>
      <section className="grid gap-4 content-start rounded-xl border border-stone-200 bg-white p-5 text-stone-900">
        <h2 className="text-lg font-bold">Downloads</h2>
        {isError ? <p role="alert">Couldn’t load download figures.</p> : !data ? <p>Loading…</p> : <>
          <dl className="grid grid-cols-3 gap-3">
            {([['All time', data.total], ['7 days', data.last7], ['30 days', data.last30]] as const).map(([label, value]) => (
              <div key={label}><dt className="text-xs text-stone-500">{label}</dt><dd className="text-2xl font-bold">{value}</dd></div>
            ))}
          </dl>
          <h3 className="font-bold text-sm">By version</h3>
          {data.versions.length === 0 ? <p className="text-sm">No releases yet.</p> : data.versions.map((v) => (
            <p key={v.versionCode} className="flex justify-between text-sm"><span>{v.versionName} ({v.versionCode})</span><span>{v.downloads}</span></p>
          ))}
          <h3 className="font-bold text-sm">By day</h3>
          <div className="max-h-48 overflow-auto">{data.daily.map((d) => (
            <p key={d.date} className="flex justify-between text-sm"><span>{d.date}</span><span>{d.count}</span></p>
          ))}</div>
        </>}
      </section>
    </div>
  );
};
