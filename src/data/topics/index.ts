import { TopicContent } from '../../types/content';
import { GUIDELINE_1_TELEMEDICINE } from './guideline1Telemedicine';
import { GUIDELINE_2_INTUSSUSCEPTION } from './guideline2Intussusception';
import { GUIDELINE_3_GASTROENTERITIS } from './guideline3Gastroenteritis';
import { GUIDELINE_4_SIDS_MONITORS } from './guideline4SidsMonitors';
import { GUIDELINE_5_CAP } from './guideline5Cap';
import { GUIDELINE_6_AOM } from './guideline6Aom';
import { GUIDELINE_7_SKIN_INFECTIONS } from './guideline7SkinInfections';
import { GUIDELINE_8_ASPLENIA } from './guideline8Asplenia';
import { GUIDELINE_9_UTI } from './guideline9Uti';

export const READY_TOPICS: TopicContent[] = [
  GUIDELINE_1_TELEMEDICINE,
  GUIDELINE_2_INTUSSUSCEPTION,
  GUIDELINE_3_GASTROENTERITIS,
  GUIDELINE_4_SIDS_MONITORS,
  GUIDELINE_5_CAP,
  GUIDELINE_6_AOM,
  GUIDELINE_7_SKIN_INFECTIONS,
  GUIDELINE_8_ASPLENIA,
  GUIDELINE_9_UTI,
];

export const TOPIC_MAP: Record<string, TopicContent> = Object.fromEntries(
  READY_TOPICS.map((topic) => [topic.id, topic])
);
