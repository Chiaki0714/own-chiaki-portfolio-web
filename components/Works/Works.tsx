import WorksClient from './WorksClient';
import { featuredWorks } from '@/data/works';

export default function Works() {
  return <WorksClient works={featuredWorks} />;
}
