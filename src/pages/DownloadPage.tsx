import { useQuery } from '@tanstack/react-query';
import { apkUrl, getLatestRelease } from '../api/appReleases';
import { useOnboarding } from '../hooks/useOnboarding';

export const DownloadPage = () => {
  const { data, isLoading, isError } = useQuery({ queryKey: ['app-release'], queryFn: getLatestRelease });
  const { markStep } = useOnboarding();
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  return (
    <div className="app-page">
      <header>
        <span className="app-page__badge">Android only · iOS coming soon</span>
        <h1 className="font-serif">AI Brief on your Android phone</h1>
        <p>Read the latest AI news, keep learning and get alerts when something new is published.</p>
        {isIos ? <p role="status"><strong>This app doesn’t work on iPhone or iPad yet.</strong> Keep using the website for now.</p>
          : isLoading ? <p role="status">Checking for the latest version…</p>
          : isError ? <p role="alert">We couldn’t load the app details. Reload to try again.</p>
          : !data ? <p>The Android app is almost ready. Check back soon.</p>
          : <>
            <a className="app-page__button" href={apkUrl} onClick={() => markStep('app')}>Download for Android</a>
            <small>Version {data.versionName} · {(data.sizeBytes / 1048576).toFixed(1)} MB · Android 7 or newer</small>
          </>}
      </header>
      <section>
        <h2 className="font-serif">Install in three steps</h2>
        <ol>
          <li><strong>Download</strong> the file on your Android phone.</li>
          <li><strong>Open it.</strong> If Android asks, allow installs from your browser.</li>
          <li><strong>Tap Install</strong>, then open AI Brief and sign in.</li>
        </ol>
      </section>
      {data?.notes && <section><h2 className="font-serif">What’s new</h2><p className="app-page__notes">{data.notes}</p></section>}
      <section><h2 className="font-serif">iOS: coming soon</h2><p>An iPhone and iPad app isn’t available yet. The website works in Safari today.</p></section>
    </div>
  );
};
