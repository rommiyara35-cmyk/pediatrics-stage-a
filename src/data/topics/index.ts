import { TopicContent } from '../../types/content';
import { GUIDELINE_1_TELEMEDICINE } from './guideline1Telemedicine';
import { GUIDELINE_2_INTUSSUSCEPTION } from './guideline2Intussusception';
import { GUIDELINE_3_GASTROENTERITIS } from './guideline3Gastroenteritis';

export const READY_TOPICS: TopicContent[] = [
  GUIDELINE_1_TELEMEDICINE,
  GUIDELINE_2_INTUSSUSCEPTION,
  GUIDELINE_3_GASTROENTERITIS,
];

export const TOPIC_MAP: Record<string, TopicContent> = Object.fromEntries(
  READY_TOPICS.map((topic) => [topic.id, topic])
);
