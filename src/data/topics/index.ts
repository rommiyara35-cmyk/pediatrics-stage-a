import { TopicContent } from '../../types/content';
import { GUIDELINE_2_INTUSSUSCEPTION } from './guideline2Intussusception';

export const READY_TOPICS: TopicContent[] = [GUIDELINE_2_INTUSSUSCEPTION];

export const TOPIC_MAP: Record<string, TopicContent> = Object.fromEntries(
  READY_TOPICS.map((topic) => [topic.id, topic])
);
