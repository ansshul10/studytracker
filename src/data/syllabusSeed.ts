import { Chapter } from '../types';

interface RawChapter {
  subject: 'maths' | 'english' | 'gs';
  category: string;
  title: string;
  totalVideos: number;
}

const RAW_SYLLABUS: RawChapter[] = [
  // MATHS — Foundation & Basics (4)
  { subject: 'maths', category: 'Foundation', title: 'Strategy & Guidance', totalVideos: 2 },
  { subject: 'maths', category: 'Foundation', title: 'SSC New Pattern Concepts', totalVideos: 3 },
  { subject: 'maths', category: 'Foundation', title: 'Calculation Videos', totalVideos: 5 },
  { subject: 'maths', category: 'Foundation', title: 'HCF & LCM', totalVideos: 8 },

  // MATHS — Arithmetic (22)
  { subject: 'maths', category: 'Arithmetic', title: 'Percentage', totalVideos: 15 },
  { subject: 'maths', category: 'Arithmetic', title: 'Profit & Loss', totalVideos: 15 },
  { subject: 'maths', category: 'Arithmetic', title: 'Discount', totalVideos: 6 },
  { subject: 'maths', category: 'Arithmetic', title: 'Simple Interest', totalVideos: 10 },
  { subject: 'maths', category: 'Arithmetic', title: 'Compound Interest', totalVideos: 12 },
  { subject: 'maths', category: 'Arithmetic', title: 'Time & Work', totalVideos: 12 },
  { subject: 'maths', category: 'Arithmetic', title: 'Work & Wages', totalVideos: 4 },
  { subject: 'maths', category: 'Arithmetic', title: 'Pipe & Cistern', totalVideos: 5 },
  { subject: 'maths', category: 'Arithmetic', title: 'Time, Speed & Distance', totalVideos: 12 },
  { subject: 'maths', category: 'Arithmetic', title: 'Train', totalVideos: 5 },
  { subject: 'maths', category: 'Arithmetic', title: 'Race', totalVideos: 4 },
  { subject: 'maths', category: 'Arithmetic', title: 'Circular Motion', totalVideos: 3 },
  { subject: 'maths', category: 'Arithmetic', title: 'Boat & Stream', totalVideos: 5 },
  { subject: 'maths', category: 'Arithmetic', title: 'Ratio', totalVideos: 12 },
  { subject: 'maths', category: 'Arithmetic', title: 'Proportion', totalVideos: 5 },
  { subject: 'maths', category: 'Arithmetic', title: 'Ages', totalVideos: 4 },
  { subject: 'maths', category: 'Arithmetic', title: 'Partnership', totalVideos: 5 },
  { subject: 'maths', category: 'Arithmetic', title: 'Mixture', totalVideos: 8 },
  { subject: 'maths', category: 'Arithmetic', title: 'Alligation', totalVideos: 6 },
  { subject: 'maths', category: 'Arithmetic', title: 'Average (New)', totalVideos: 10 },
  { subject: 'maths', category: 'Arithmetic', title: 'Simplification', totalVideos: 8 },
  { subject: 'maths', category: 'Arithmetic', title: 'Surds & Indices', totalVideos: 8 },

  // MATHS — Advance (14)
  { subject: 'maths', category: 'Advance', title: 'Number System', totalVideos: 25 },
  { subject: 'maths', category: 'Advance', title: 'Arithmetic & Geometric Progression (AP & GP)', totalVideos: 8 },
  { subject: 'maths', category: 'Advance', title: 'Algebra', totalVideos: 30 },
  { subject: 'maths', category: 'Advance', title: 'Quadratic Equation', totalVideos: 6 },
  { subject: 'maths', category: 'Advance', title: 'Trigonometry', totalVideos: 25 },
  { subject: 'maths', category: 'Advance', title: 'Maxima & Minima (Trigonometry)', totalVideos: 5 },
  { subject: 'maths', category: 'Advance', title: 'Height & Distance', totalVideos: 6 },
  { subject: 'maths', category: 'Advance', title: 'Geometry', totalVideos: 35 },
  { subject: 'maths', category: 'Advance', title: 'Mensuration 2D', totalVideos: 20 },
  { subject: 'maths', category: 'Advance', title: 'Mensuration 3D', totalVideos: 20 },
  { subject: 'maths', category: 'Advance', title: 'Co-ordinate Geometry', totalVideos: 8 },
  { subject: 'maths', category: 'Advance', title: 'Probability', totalVideos: 6 },
  { subject: 'maths', category: 'Advance', title: 'Data Interpretation (D.I)', totalVideos: 8 },
  { subject: 'maths', category: 'Advance', title: 'Statistics', totalVideos: 6 },

  // ENGLISH — Grammar & Usage (20)
  { subject: 'english', category: 'Grammar', title: 'Basics of English (Updated)', totalVideos: 6 },
  { subject: 'english', category: 'Grammar', title: 'Subject-Verb Agreement', totalVideos: 7 },
  { subject: 'english', category: 'Grammar', title: 'Tense', totalVideos: 10 },
  { subject: 'english', category: 'Grammar', title: 'Mood & Conditional', totalVideos: 5 },
  { subject: 'english', category: 'Grammar', title: 'Narration', totalVideos: 8 },
  { subject: 'english', category: 'Grammar', title: 'Noun', totalVideos: 8 },
  { subject: 'english', category: 'Grammar', title: 'Voice', totalVideos: 7 },
  { subject: 'english', category: 'Grammar', title: 'Pronoun', totalVideos: 7 },
  { subject: 'english', category: 'Grammar', title: 'Adjective', totalVideos: 7 },
  { subject: 'english', category: 'Grammar', title: 'Adverb', totalVideos: 6 },
  { subject: 'english', category: 'Grammar', title: 'Conjunction', totalVideos: 6 },
  { subject: 'english', category: 'Grammar', title: 'Determiners', totalVideos: 4 },
  { subject: 'english', category: 'Grammar', title: 'Question-Tag', totalVideos: 3 },
  { subject: 'english', category: 'Grammar', title: 'Inversion', totalVideos: 3 },
  { subject: 'english', category: 'Grammar', title: 'Verb', totalVideos: 10 },
  { subject: 'english', category: 'Grammar', title: 'Article', totalVideos: 5 },
  { subject: 'english', category: 'Grammar', title: 'Preposition', totalVideos: 10 },
  { subject: 'english', category: 'Grammar', title: 'Non-Finite Verb', totalVideos: 6 },
  { subject: 'english', category: 'Grammar', title: 'Superfluous Expression', totalVideos: 3 },
  { subject: 'english', category: 'Practice', title: 'Error Detection Mix Practice', totalVideos: 10 },

  // GS — Core GS (11)
  { subject: 'gs', category: 'Geography', title: 'Indian Geography', totalVideos: 25 },
  { subject: 'gs', category: 'Geography', title: 'World Geography', totalVideos: 15 },
  { subject: 'gs', category: 'Static', title: 'Static GK', totalVideos: 25 },
  { subject: 'gs', category: 'Tech', title: 'Computer', totalVideos: 15 },
  { subject: 'gs', category: 'Core GS', title: 'Polity', totalVideos: 30 },
  { subject: 'gs', category: 'Core GS', title: 'Economics', totalVideos: 20 },
  { subject: 'gs', category: 'Core GS', title: 'History', totalVideos: 40 },
  { subject: 'gs', category: 'Science', title: 'Biology', totalVideos: 25 },
  { subject: 'gs', category: 'Science', title: 'Chemistry', totalVideos: 20 },
  { subject: 'gs', category: 'Science', title: 'Physics', totalVideos: 20 },
  { subject: 'gs', category: 'Current', title: 'Current Affairs', totalVideos: 15 },
];

export function buildSeedChapters(): Chapter[] {
  return RAW_SYLLABUS.map((item, idx) => ({
    id: `${item.subject}-${String(idx + 1).padStart(2, '0')}`,
    subject: item.subject,
    category: item.category,
    title: item.title,
    totalVideos: item.totalVideos,
    completedVideos: 0,
    orderIndex: idx,
    notes: '',
    lastUpdatedAt: null,
  }));
}
