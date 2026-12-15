// Top High-Frequency Irregular Verbs + Interactive Tense Helper + Daily Quests

export const IRREGULAR_VERBS = [
  { v1: 'be', v2: 'was / were', v3: 'been', ru: 'быть', vi: 'thì, là, ở', ex: 'We were very happy yesterday.' },
  { v1: 'go', v2: 'went', v3: 'gone', ru: 'идти, ехать', vi: 'đi', ex: 'She went to the beach last week.' },
  { v1: 'do', v2: 'did', v3: 'done', ru: 'делать', vi: 'làm', ex: 'I did all my exercises today.' },
  { v1: 'have', v2: 'had', v3: 'had', ru: 'иметь', vi: 'có', ex: 'We had a great dinner together.' },
  { v1: 'see', v2: 'saw', v3: 'seen', ru: 'видеть', vi: 'nhìn thấy', ex: 'I saw a great movie yesterday.' },
  { v1: 'come', v2: 'came', v3: 'come', ru: 'приходить', vi: 'đến', ex: 'He came home very late.' },
  { v1: 'take', v2: 'took', v3: 'taken', ru: 'брать', vi: 'lấy, cầm', ex: 'She took a taxi to the airport.' },
  { v1: 'make', v2: 'made', v3: 'made', ru: 'создавать, делать', vi: 'tạo ra, làm', ex: 'I made fresh coffee for you.' },
  { v1: 'get', v2: 'got', v3: 'got / gotten', ru: 'получать', vi: 'nhận được', ex: 'We got your message this morning.' },
  { v1: 'know', v2: 'knew', v3: 'known', ru: 'знать', vi: 'biết', ex: 'I knew the answer immediately.' },
  { v1: 'say', v2: 'said', v3: 'said', ru: 'сказать', vi: 'nói', ex: 'She said everything will be fine.' },
  { v1: 'give', v2: 'gave', v3: 'given', ru: 'давать', vi: 'cho, tặng', ex: 'He gave me a nice gift.' },
  { v1: 'find', v2: 'found', v3: 'found', ru: 'находить', vi: 'tìm thấy', ex: 'I finally found my keys.' },
  { v1: 'think', v2: 'thought', v3: 'thought', ru: 'думать', vi: 'nghĩ', ex: 'I thought about you all day.' },
  { v1: 'buy', v2: 'bought', v3: 'bought', ru: 'покупать', vi: 'mua', ex: 'We bought tickets for the trip.' },
  { v1: 'speak', v2: 'spoke', v3: 'spoken', ru: 'говорить', vi: 'nói (ngôn ngữ)', ex: 'They spoke English very clearly.' },
  { v1: 'write', v2: 'wrote', v3: 'written', ru: 'писать', vi: 'viết', ex: 'She wrote a long message.' },
  { v1: 'read', v2: 'read (/red/)', v3: 'read (/red/)', ru: 'читать', vi: 'đọc', ex: 'I read this book last month.' },
  { v1: 'eat', v2: 'ate', v3: 'eaten', ru: 'есть', vi: 'ăn', ex: 'We ate delicious pho for lunch.' },
  { v1: 'drink', v2: 'drank', v3: 'drunk', ru: 'пить', vi: 'uống', ex: 'He drank two cups of coffee.' },
  { v1: 'sleep', v2: 'slept', v3: 'slept', ru: 'спать', vi: 'ngủ', ex: 'I slept really well last night.' },
  { v1: 'feel', v2: 'felt', v3: 'felt', ru: 'чувствовать', vi: 'cảm thấy', ex: 'She felt confident during the test.' },
  { v1: 'meet', v2: 'met', v3: 'met', ru: 'встречать', vi: 'gặp gỡ', ex: 'We met at a cozy cafe.' },
  { v1: 'understand', v2: 'understood', v3: 'understood', ru: 'понимать', vi: 'hiểu', ex: 'I understood every single word.' }
];

export const TENSE_MATRIX = {
  usually: {
    label: { ru: 'Обычно / Регулярно', vi: 'Thói quen / Lặp lại' },
    name: 'Present Simple',
    pos: { formula: 'S + V1 (he/she/it + s/es)', ex: 'She speaks English every day.', ru: 'Она говорит по-английски каждый день.', vi: 'Cô ấy nói tiếng Anh mỗi ngày.' },
    neg: { formula: "S + don't / doesn't + V1", ex: "He doesn't work on Sunday.", ru: 'Он не работает в воскресенье.', vi: 'Anh ấy không làm việc vào Chủ nhật.' },
    q: { formula: 'Do / Does + S + V1?', ex: 'Do you understand this rule?', ru: 'Ты понимаешь это правило?', vi: 'Bạn có hiểu quy tắc này không?' }
  },
  now: {
    label: { ru: 'Прямо сейчас', vi: 'Đang diễn ra ngay lúc này' },
    name: 'Present Continuous',
    pos: { formula: 'S + am / is / are + V-ing', ex: 'I am learning English right now.', ru: 'Я учу английский прямо сейчас.', vi: 'Ngay lúc này tôi đang học tiếng Anh.' },
    neg: { formula: "S + am not / isn't / aren't + V-ing", ex: "She isn't sleeping now.", ru: 'Она сейчас не спит.', vi: 'Bây giờ cô ấy không đang ngủ.' },
    q: { formula: 'Am / Is / Are + S + V-ing?', ex: 'What are you doing right now?', ru: 'Что ты сейчас делаешь?', vi: 'Bạn đang làm gì ngay lúc này?' }
  },
  past: {
    label: { ru: 'В прошлом (вчера)', vi: 'Trong quá khứ (hôm qua)' },
    name: 'Past Simple',
    pos: { formula: 'S + V2 / V-ed', ex: 'We bought tickets yesterday.', ru: 'Мы купили билеты вчера.', vi: 'Hôm qua chúng tôi đã mua vé.' },
    neg: { formula: "S + didn't + V1", ex: "I didn't see your message.", ru: 'Я не видел твоё сообщение.', vi: 'Tôi đã không thấy tin nhắn của bạn.' },
    q: { formula: 'Did + S + V1?', ex: 'Did you sleep well?', ru: 'Ты хорошо спал(а)?', vi: 'Bạn có ngủ ngon không?' }
  },
  future: {
    label: { ru: 'В будущем (завтра)', vi: 'Trong tương lai (ngày mai)' },
    name: 'Future (Will / Going to)',
    pos: { formula: 'S + will + V1   |   S + am/is/are + going to + V1', ex: 'We are going to travel together.', ru: 'Мы собираемся путешествовать вместе.', vi: 'Chúng ta dự định sẽ đi du lịch cùng nhau.' },
    neg: { formula: "S + won't + V1   |   S + isn't going to + V1", ex: "I won't forget this moment.", ru: 'Я не забуду этот момент.', vi: 'Tôi sẽ không quên khoảnh khắc này.' },
    q: { formula: 'Will + S + V1?   |   Are you going to + V1?', ex: 'Will you help me tomorrow?', ru: 'Ты поможешь мне завтра?', vi: 'Ngày mai bạn sẽ giúp tôi chứ?' }
  }
};

export function getDailyQuests(profile) {
  const xpProgress = Math.min(50, profile.todayXp || 0);
  const ansProgress = Math.min(10, profile.todayAnswered || 0);
  const savedCount = (profile.savedVocab || []).length;
  const reviewGoal = Math.min(1, savedCount > 0 ? 1 : (profile.todayReviews || 0));

  return [
    {
      id: 'q-xp',
      title: { ru: 'Набери 50 XP за сегодня', vi: 'Đạt 50 XP trong hôm nay' },
      current: xpProgress,
      target: 50,
      done: xpProgress >= 50
    },
    {
      id: 'q-ans',
      title: { ru: 'Дай 10 правильных ответов', vi: 'Trả lời đúng 10 câu hôm nay' },
      current: ansProgress,
      target: 10,
      done: ansProgress >= 10
    },
    {
      id: 'q-save',
      title: { ru: 'Сохрани слово в личный словарь или пройди повтор', vi: 'Lưu 1 từ vào sổ tay hoặc ôn tập SRS' },
      current: reviewGoal,
      target: 1,
      done: reviewGoal >= 1
    }
  ];
}
