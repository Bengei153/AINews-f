import { apiClient, VITE_API_BASE_URL } from './client';

export interface Release { versionName: string; versionCode: number; notes: string; sizeBytes: number; publishedAt: string }
export interface DownloadStats {
  total: number; last7: number; last30: number;
  daily: { date: string; count: number }[];
  versions: { versionName: string; versionCode: number; downloads: number }[];
}
export const apkUrl = `${VITE_API_BASE_URL}/app/download`;
export const getLatestRelease = async () => (await apiClient.get<Release | ''>('/app/latest')).data || null;
export const getDownloadStats = async () => (await apiClient.get<DownloadStats>('/app/stats')).data;
export const publishRelease = (form: FormData) =>
  apiClient.post('/app/releases', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 0 });
