import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAiTools } from '../api/aiTools';
import { apiClient } from '../api/client';

export const SpotlightPanel = () => {
  const client = useQueryClient();
  const { data: tools = [] } = useQuery({ queryKey: ['ai-tools', 'spotlight-admin'], queryFn: () => getAiTools() });
  const [message, setMessage] = useState('');
  const [toolId, setToolId] = useState('');
  const selected: any = tools.find((t) => t.id === toolId);
  const current: any = tools.find((t: any) => t.isFeaturedToday);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      await apiClient.put(`/ai-tools/${values.toolId}/spotlight`, {
        affiliateUrl: values.affiliateUrl, details: values.details, days: Number(values.days),
      });
      setMessage('Spotlight updated. The link and explanation are saved to this tool.'); await client.invalidateQueries();
    } catch (error: any) {
      setMessage(error?.response?.data?.message ?? 'Could not save. Try again.');
    }
  };
  const field = 'w-full rounded-lg border border-stone-300 bg-white text-stone-900 px-3 py-2 text-sm';

  return (
    <form onSubmit={submit} className="grid gap-3 bg-white text-stone-900 border border-stone-200 rounded-2xl p-4 sm:p-6 shadow-sm max-w-2xl mb-6">
      <h2 className="text-lg font-bold">Set the Spotlight</h2>
      <p className="text-sm">Now showing: {current?.name ?? 'nothing yet'}. A new tool? Add it with the form below first.</p>
      <label className="text-sm">Tool<select name="toolId" required className={field} value={toolId}
        onChange={(e) => { setToolId(e.target.value); setMessage(''); }}>
        <option value="" disabled>Choose a tool</option>
        {tools.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select></label>
      <label className="text-sm">Affiliate link<input key={`link-${toolId}`} defaultValue={selected?.affiliateUrl ?? ''} name="affiliateUrl" type="url" placeholder="https://" className={field} /></label>
      <label className="text-sm">Explain the tool<textarea key={`details-${toolId}`} defaultValue={selected?.details ?? ''} name="details" rows={6} className={field} /></label>
      <label className="text-sm">Days to keep it up<input name="days" type="number" min="1" max="90" defaultValue="7" required className={field} /></label>
      <button className="rounded-lg bg-stone-900 px-4 py-3 text-sm font-bold text-white">Put in Spotlight</button>
      <p role="status" className="text-sm">{message}</p>
    </form>
  );
};
