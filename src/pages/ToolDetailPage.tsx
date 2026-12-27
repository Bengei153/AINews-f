import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getAiTools } from '../api/aiTools';
import { trackEvent } from '../api/analytics';

export const ToolDetailPage = () => {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery({ queryKey: ['ai-tools', 'detail'], queryFn: () => getAiTools() });
  const tool: any = data?.find((t) => t.slug === slug);

  if (isLoading) return <p role="status" className="state-screen">Loading…</p>;
  if (!tool) return (
    <div className="state-screen">
      <h1>{isError ? 'We couldn’t load this tool' : 'Tool not found'}</h1>
      <Link to="/tools">Browse all tools</Link>
    </div>
  );

  return (
    <article className="app-page">
      <Link to="/tools">← All tools</Link>
      <header>
        {tool.logoUrl && <img src={tool.logoUrl} alt="" width={72} height={72} style={{ borderRadius: 16 }} />}
        <span className="app-page__badge">{tool.categoryLabel} · {tool.pricing}</span>
        <h1 className="font-serif">{tool.name}</h1>
        <p>{tool.description}</p>
        <a className="app-page__button" href={tool.affiliateUrl || tool.websiteUrl} target="_blank" rel="noopener noreferrer sponsored"
          onClick={() => trackEvent('OutboundClick', 'Tool', tool.id)}>
          {tool.affiliateUrl ? `Register for ${tool.name}` : `Visit ${tool.name}`}
        </a>
        {tool.affiliateUrl && <small>Affiliate link: we may earn a commission if you sign up.</small>}
      </header>
      {tool.details && <section><h2 className="font-serif">About {tool.name}</h2><p className="app-page__notes">{tool.details}</p></section>}
    </article>
  );
};
