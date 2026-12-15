import { LESSONS_PART_1 } from './lessons_part1.js';
import { LESSONS_PART_2 } from './lessons_part2.js';

export const PLAYLIST_URLS = {
  ru: 'https://www.youtube.com/playlist?list=PLD6SPjEPomaustGSgYNsn3V62BTQeH85X',
  vi: 'https://www.youtube.com/@tienganhlangmaster/playlists'
};
export const VI_ELIGHT_URL = 'https://www.youtube.com/@ElightLearningEnglish/playlists';
export const PLAYLIST_URL = PLAYLIST_URLS.ru;

const RU_LIST = '&list=PLD6SPjEPomaustGSgYNsn3V62BTQeH85X';

export const LESSON_VIDEOS = {
  1:  { ru: `https://www.youtube.com/watch?v=Hp9wUEDasY4${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=iiXovKHulFA' },
  2:  { ru: `https://www.youtube.com/watch?v=nXI9CN5a6ew${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=2rohVIy3v1U' },
  3:  { ru: `https://www.youtube.com/watch?v=GCNEqFJM3GA${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=TjWpg6r22pY' },
  4:  { ru: `https://www.youtube.com/watch?v=1nkoP6NosxU${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=2rohVIy3v1U' },
  5:  { ru: `https://www.youtube.com/watch?v=nPXmJZx60K0${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=f-8JWE1HlTI' },
  6:  { ru: `https://www.youtube.com/watch?v=g54X7P-QMQ8${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=f-8JWE1HlTI' },
  7:  { ru: `https://www.youtube.com/watch?v=006VR_z3iYc${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=615eFVDySCE' },
  8:  { ru: `https://www.youtube.com/watch?v=MoVZGyxjnbg${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=oZeiWAdEofM' },
  9:  { ru: `https://www.youtube.com/watch?v=RT7Iy7OZcos${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=oZeiWAdEofM' },
  10: { ru: 'https://www.youtube.com/watch?v=AIf3BThtRXY',           vi: 'https://www.youtube.com/watch?v=4VGirnjA7eQ' },
  11: { ru: 'https://www.youtube.com/watch?v=l2USqdYv2T8',           vi: 'https://www.youtube.com/watch?v=6N5Rk56Ngkc' },
  12: { ru: 'https://www.youtube.com/watch?v=ECNZWorh6O4',           vi: 'https://www.youtube.com/watch?v=RAmQBgbDnVU' },
  13: { ru: 'https://www.youtube.com/watch?v=XyfdjZq2LfU',           vi: 'https://www.youtube.com/watch?v=cw9-a-gIY6I' },
  14: { ru: 'https://www.youtube.com/watch?v=w8MOT27q7Eg',           vi: 'https://www.youtube.com/watch?v=DkbsCabha7s' },
  15: { ru: `https://www.youtube.com/watch?v=CY3wNk3_Rnw${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=uaP8x09RldE' },
  16: { ru: `https://www.youtube.com/watch?v=Ol4La1-di8o${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=g8bEakE-6GA' },
  17: { ru: 'https://www.youtube.com/watch?v=MrbUPmpESVY',           vi: 'https://www.youtube.com/watch?v=Fi8STlZi-Ag' },
  18: { ru: `https://www.youtube.com/watch?v=li27_C1zaH0${RU_LIST}`, vi: 'https://www.youtube.com/watch?v=lj-kOiJkh60' }
};

export function getLessonVideoUrl(lesson, lang = 'ru') {
  if (lesson?.videoUrl) return typeof lesson.videoUrl === 'string' ? lesson.videoUrl : (lesson.videoUrl[lang] || lesson.videoUrl.ru);
  const entry = LESSON_VIDEOS[lesson?.number];
  if (entry) return entry[lang] || entry.ru;
  return PLAYLIST_URLS[lang] || PLAYLIST_URLS.ru;
}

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
