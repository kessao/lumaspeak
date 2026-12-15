import { LESSONS_PART_1 } from './lessons_part1.js';
import { LESSONS_PART_2 } from './lessons_part2.js';

export const PLAYLIST_URLS = {
  ru: 'https://www.youtube.com/playlist?list=PLD6SPjEPomaustGSgYNsn3V62BTQeH85X',
  vi: 'https://www.youtube.com/@tienganhlangmaster/playlists'
};
export const VI_ELIGHT_URL = 'https://www.youtube.com/@ElightLearningEnglish/playlists';
export const PLAYLIST_URL = PLAYLIST_URLS.ru;

export const UNITS = [
  {
    id: 'unit-1',
    number: 1,
    title: { ru: 'Present Simple: База до автоматизма', vi: 'Hiện tại đơn: Phản xạ cốt lõi' },
    subtitle: { ru: 'Утверждения, отрицания, вопросы и первая контрольная', vi: 'Khẳng định, phủ định, câu hỏi và bài thi thử số 1' },
    color: '#E11D48',
    badge: '🎯'
  },
  {
    id: 'unit-2',
    number: 2,
    title: { ru: 'Глагол to be и главная ловушка', vi: 'Động từ to be & Bẫy kinh điển' },
    subtitle: { ru: 'am/is/are против do/does + There is/are', vi: 'am/is/are so với do/does + There is/are' },
    color: '#2563EB',
    badge: '⚡'
  },
  {
    id: 'unit-3',
    number: 3,
    title: { ru: 'Свободный A1 и Экзамен', vi: 'Làm chủ trình độ A1' },
    subtitle: { ru: 'Местоимения, can, Present Continuous и экзамен A1', vi: 'Đại từ, can, Hiện tại tiếp diễn & thi tốt nghiệp A1' },
    color: '#7C3AED',
    badge: '👑'
  },
  {
    id: 'unit-4',
    number: 4,
    title: { ru: 'Уровень A2: Прошлое, Будущее, Путешествия', vi: 'Trình độ A2: Quá khứ, Tương lai & Du lịch' },
    subtitle: { ru: 'Past Simple, Will / Going to и живые диалоги (Murphy + Oxford)', vi: 'Quá khứ đơn, Will / Going to & giao tiếp thực tế' },
    color: '#0D9488',
    badge: '✈️'
  }
];

export const BUILTIN_LESSONS = [...LESSONS_PART_1, ...LESSONS_PART_2];
