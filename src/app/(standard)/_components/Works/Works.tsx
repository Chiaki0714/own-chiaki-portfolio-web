import WorksClient from './WorksClient';
import { featuredWorks } from '@/data/works';

// Replace this adapter with a server-side CMS query ordered by editorial rank.
const limit = 4;
export default function Works() {
  return <WorksClient works={featuredWorks.slice(0, limit)} />;
}
