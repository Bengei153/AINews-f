import { useQuery } from '@tanstack/react-query';
import { apkUrl, getLatestRelease } from '../api/appReleases';

export const DownloadPage = () => {
  const { data, isLoading, isError } = useQuery({ queryKey: ['app-release'], queryFn: getLatestRelease });
  return (
    <div className="state-screen">
      <h1>AI Brief for Android</h1>
      {isLoading ? <p role="status">Checking for the latest version…</p>
        : isError ? <p role="alert">We couldn’t load the app details. Reload to try again.</p>
        : !data ? <p>The app isn’t available yet. Check back soon.</p>
        : <>
          <p>Version {data.versionName} · {(data.sizeBytes / 1048576).toFixed(1)} MB · {new Date(data.publishedAt).toLocaleDateString()}</p>
          <a href={apkUrl}>Download APK</a>
          {data.notes && <p style={{ whiteSpace: 'pre-line' }}>{data.notes}</p>}
          <p>Open the downloaded file, then allow installs from your browser if Android asks.</p>
        </>}
    </div>
  );
};
