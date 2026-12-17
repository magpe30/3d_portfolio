import { Analytics } from '@vercel/analytics/react';
import { filterPageview } from '../utils/analytics';

export default function VisitorAnalytics() {
  if (!import.meta.env.PROD || import.meta.env.VITE_ENABLE_ANALYTICS !== 'true') return null;
  return <Analytics beforeSend={filterPageview} />;
}
