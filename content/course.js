import s1 from './stage1.js'; import s2 from './stage2.js'; import s3 from './stage3.js';
import s4 from './stage4.js'; import s5 from './stage5.js'; import s6 from './stage6.js';
export const STAGES = [s1, s2, s3, s4, s5, s6];
// Readers of Devanagari take two script lessons; newcomers take eight.
export const lessonsFor = track => STAGES.flatMap(s => s.lessons.filter(l => !l.track || l.track === track).map(l => ({ ...l, stage: s })));
export const LESSON = Object.fromEntries(STAGES.flatMap(s => s.lessons.map(l => [l.id, { ...l, stage: s }])));
