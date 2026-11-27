import { TopicContent } from '../../types/content';
import { GUIDELINE_1_TELEMEDICINE } from './guideline1Telemedicine';
import { GUIDELINE_2_INTUSSUSCEPTION } from './guideline2Intussusception';
import { GUIDELINE_3_GASTROENTERITIS } from './guideline3Gastroenteritis';
import { GUIDELINE_4_SIDS_MONITORS } from './guideline4SidsMonitors';
import { GUIDELINE_5_CAP } from './guideline5Cap';
import { GUIDELINE_6_AOM } from './guideline6Aom';

export const READY_TOPICS: TopicContent[] = [
  GUIDELINE_1_TELEMEDICINE,
  GUIDELINE_2_INTUSSUSCEPTION,
  GUIDELINE_3_GASTROENTERITIS,
  GUIDELINE_4_SIDS_MONITORS,
  GUIDELINE_5_CAP,
  GUIDELINE_6_AOM,
];

export const TOPIC_MAP: Record<string, TopicContent> = Object.fromEntries(
  READY_TOPICS.map((topic) => [topic.id, topic])
);
