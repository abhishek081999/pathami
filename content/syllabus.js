import t1 from './topics/t1.js'; import t2 from './topics/t2.js'; import t3 from './topics/t3.js'; import t4 from './topics/t4.js';
import t5 from './topics/t5.js'; import t6 from './topics/t6.js'; import t7 from './topics/t7.js'; import t8 from './topics/t8.js';
export const SYLLABUS = [t1, t2, t3, t4, t5, t6, t7, t8];
export const TOPICS = SYLLABUS.flatMap(s => s.topics.map(t => ({ ...t, stage: s })));
export const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
