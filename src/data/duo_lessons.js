// Optional Co-op Duo Lessons (Real-Life Roleplay Dialogues) + Oxford 3000 Word of the Day

export const WORDS_OF_DAY = [
  {
    word: 'fluently',
    ipa: '/ˈfluːəntli/',
    pos: 'adv',
    ru: 'свободно, бегло (о речи)',
    vi: 'một cách trôi chảy, lưu loát',
    example: 'We are going to speak English fluently together.',
    exRu: 'Мы будем свободно говорить по-английски вместе.',
    exVi: 'Chúng ta sẽ nói tiếng Anh trôi chảy cùng nhau.'
  },
  {
    word: 'actually',
    ipa: '/ˈæktʃuəli/',
    pos: 'adv',
    ru: 'на самом деле, вообще-то',
    vi: 'thực ra, thật sự là',
    example: 'Actually, this rule is very simple.',
    exRu: 'На самом деле, это правило очень простое.',
    exVi: 'Thực ra quy tắc này rất đơn giản.'
  },
  {
    word: 'confident',
    ipa: '/ˈkɒnfɪdənt/',
    pos: 'adj',
    ru: 'уверенный в себе',
    vi: 'tự tin',
    example: 'Practice every day and you will feel confident.',
    exRu: 'Практикуйся каждый день, и ты почувствуешь уверенность.',
    exVi: 'Luyện tập mỗi ngày và bạn sẽ thấy tự tin.'
  },
  {
    word: 'together',
    ipa: '/təˈɡeðər/',
    pos: 'adv',
    ru: 'вместе',
    vi: 'cùng nhau',
    example: 'Learning together makes everything more fun.',
    exRu: 'Учиться вместе делает всё намного веселее.',
    exVi: 'Học cùng nhau làm mọi thứ vui hơn nhiều.'
  },
  {
    word: 'schedule',
    ipa: '/ˈskedʒuːl/',
    pos: 'noun',
    ru: 'расписание, график',
    vi: 'lịch trình, thời gian biểu',
    example: 'What is our schedule for tomorrow?',
    exRu: 'Какое у нас расписание на завтра?',
    exVi: 'Lịch trình ngày mai của chúng ta thế nào?'
  },
  {
    word: 'recommend',
    ipa: '/ˌrekəˈmend/',
    pos: 'verb',
    ru: 'рекомендовать, советовать',
    vi: 'gợi ý, đề xuất',
    example: 'Can you recommend a good local restaurant?',
    exRu: 'Можете порекомендовать хороший местный ресторан?',
    exVi: 'Bạn có thể gợi ý một nhà hàng địa phương ngon không?'
  },
  {
    word: 'improve',
    ipa: '/ɪmˈpruːv/',
    pos: 'verb',
    ru: 'улучшать, совершенствовать',
    vi: 'cải thiện, nâng cao',
    example: 'I want to improve my pronunciation.',
    exRu: 'Я хочу улучшить своё произношение.',
    exVi: 'Tôi muốn cải thiện phát âm của mình.'
  }
];

export function getWordOfTheDay() {
  const dayIndex = Math.floor(Date.now() / 86400000) % WORDS_OF_DAY.length;
  return WORDS_OF_DAY[dayIndex];
}

export const DUO_LESSONS = [
  {
    id: 'duo-morning-coffee',
    level: 'A1',
    icon: 'sun',
    color: '#E11D48',
    xpReward: 60,
    title: { ru: 'Утренний кофе и планы', vi: 'Cà phê sáng & kế hoạch' },
    subtitle: { ru: 'Обсуждаем утро, завтрак и планы на день вдвоём', vi: 'Trò chuyện buổi sáng, ăn sáng và kế hoạch trong ngày' },
    turns: [
      { role: 'p1', ru: 'Доброе утро! Ты хорошо спала?', vi: 'Chào buổi sáng! Em ngủ ngon không?', en: 'Good morning! Did you sleep well?' },
      { role: 'p2', ru: 'Да, очень хорошо! Хочешь кофе?', vi: 'Có, rất ngon! Anh có muốn uống cà phê không?', en: 'Yes, very well! Do you want some coffee?', alt: ['Yes, very well! Do you want coffee?'] },
      { role: 'p1', ru: 'Да, пожалуйста. Что ты собираешься делать сегодня?', vi: 'Có, làm ơn. Hôm nay em định làm gì?', en: 'Yes, please. What are you going to do today?' },
      { role: 'p2', ru: 'Я работаю до шести, а потом я свободна.', vi: 'Em làm việc đến 6 giờ, sau đó em rảnh.', en: 'I work until six, and then I am free', alt: ["I work until six, and then I'm free", 'I work until 6, and then I am free'] },
      { role: 'p1', ru: 'Отлично! Давай поужинаем вместе вечером.', vi: 'Tuyệt quá! Tối nay mình đi ăn tối cùng nhau nhé.', en: "Great! Let's have dinner together in the evening", alt: ["Great! Let's have dinner together tonight"] },
      { role: 'p2', ru: 'Звучит замечательно! Я люблю эту идею.', vi: 'Nghe tuyệt lắm! Em thích ý tưởng này.', en: 'Sounds great! I love this idea', alt: ['That sounds great! I love this idea'] }
    ]
  },
  {
    id: 'duo-restaurant',
    level: 'A1',
    icon: 'sparkles',
    color: '#2563EB',
    xpReward: 65,
    title: { ru: 'В ресторане: заказываем еду', vi: 'Tại nhà hàng: Gọi món cùng nhau' },
    subtitle: { ru: 'Вежливый заказ, выбор блюд и оплата счёта', vi: 'Gọi món lịch sự, chọn đồ ăn và thanh toán' },
    turns: [
      { role: 'p1', ru: 'Столик на двоих, пожалуйста.', vi: 'Cho chúng tôi một bàn cho hai người nhé.', en: 'A table for two, please' },
      { role: 'p2', ru: 'Можно нам посмотреть меню?', vi: 'Chúng tôi có thể xem thực đơn được không?', en: 'Can we see the menu?', alt: ['Could we see the menu?', 'Can we see the menu, please?'] },
      { role: 'p1', ru: 'Что ты хочешь заказать?', vi: 'Em muốn gọi món gì?', en: 'What do you want to order?', alt: ['What would you like to order?'] },
      { role: 'p2', ru: 'Я бы хотела суп и зелёный чай.', vi: 'Em muốn gọi một bát súp và trà xanh.', en: 'I would like soup and green tea', alt: ["I'd like soup and green tea", 'I would like a soup and green tea'] },
      { role: 'p1', ru: 'А я возьму курицу с рисом, пожалуйста.', vi: 'Còn anh sẽ gọi gà với cơm nhé.', en: 'And I will have chicken with rice, please', alt: ["And I'll have chicken with rice, please", 'I will have chicken with rice, please'] },
      { role: 'p2', ru: 'Извините, можно счёт, пожалуйста?', vi: 'Xin lỗi, cho chúng tôi thanh toán nhé?', en: 'Excuse me, can we have the bill, please?', alt: ['Excuse me, the bill please', 'Excuse me, can we have the check, please?'] }
    ]
  },
  {
    id: 'duo-travel-plan',
    level: 'A2',
    icon: 'plane',
    color: '#0D9488',
    xpReward: 75,
    title: { ru: 'Планируем путешествие', vi: 'Lên kế hoạch du lịch cùng nhau' },
    subtitle: { ru: 'Выбираем город, отель и даты поездки', vi: 'Chọn điểm đến, khách sạn và lịch trình' },
    turns: [
      { role: 'p1', ru: 'Куда мы поедем в следующем месяце?', vi: 'Tháng sau chúng ta sẽ đi đâu?', en: 'Where are we going to go next month?', alt: ['Where will we go next month?'] },
      { role: 'p2', ru: 'Я хочу увидеть море и тёплый пляж.', vi: 'Em muốn ngắm biển và bãi biển ấm áp.', en: 'I want to see the sea and a warm beach' },
      { role: 'p1', ru: 'Я могу забронировать отель рядом с пляжем.', vi: 'Anh có thể đặt khách sạn gần bãi biển.', en: 'I can book a hotel near the beach' },
      { role: 'p2', ru: 'Сколько времени займёт перелёт?', vi: 'Chuyến bay sẽ mất bao lâu?', en: 'How long will the flight take?', alt: ['How long does the flight take?'] },
      { role: 'p1', ru: 'Около трёх часов. Билеты не дорогие.', vi: 'Khoảng 3 tiếng. Vé không đắt đâu.', en: 'About three hours. The tickets are not expensive', alt: ["About three hours. The tickets aren't expensive", 'About 3 hours. The tickets are not expensive'] },
      { role: 'p2', ru: 'Не могу дождаться нашей поездки!', vi: 'Em không thể chờ đợi đến chuyến đi của chúng ta!', en: "I can't wait for our trip!", alt: ['I cannot wait for our trip!'] }
    ]
  },
  {
    id: 'duo-evening-chat',
    level: 'A2',
    icon: 'moon',
    color: '#7C3AED',
    xpReward: 75,
    title: { ru: 'Вечерний разговор: как прошёл день', vi: 'Trò chuyện buổi tối: Ngày hôm nay thế nào?' },
    subtitle: { ru: 'Делимся впечатлениями дня в Past Simple и Present', vi: 'Chia sẻ chuyện trong ngày bằng Quá khứ đơn & Hiện tại' },
    turns: [
      { role: 'p1', ru: 'Как прошёл твой день сегодня?', vi: 'Hôm nay ngày của em thế nào?', en: 'How was your day today?', alt: ['How was your day?'] },
      { role: 'p2', ru: 'Он был занятым, но очень интересным.', vi: 'Hôm nay khá bận nhưng rất thú vị.', en: 'It was busy, but very interesting' },
      { role: 'p1', ru: 'Ты уже поужинала?', vi: 'Em đã ăn tối chưa?', en: 'Did you have dinner yet?', alt: ['Have you had dinner yet?', 'Did you already have dinner?'] },
      { role: 'p2', ru: 'Ещё нет. Давай приготовим что-нибудь вместе.', vi: 'Vẫn chưa. Mình cùng nấu món gì đó nhé.', en: "Not yet. Let's cook something together" },
      { role: 'p1', ru: 'Я купил свежие фрукты по дороге домой.', vi: 'Anh đã mua trái cây tươi trên đường về nhà.', en: 'I bought fresh fruit on the way home', alt: ['I bought fresh fruits on the way home'] },
      { role: 'p2', ru: 'Спасибо! Я так рада, что мы учим английский вместе.', vi: 'Cảm ơn anh! Em rất vui vì chúng ta học tiếng Anh cùng nhau.', en: 'Thank you! I am so happy that we learn English together', alt: ["Thank you! I'm so happy we learn English together", 'Thank you! I am so happy we study English together'] }
    ]
  }
];
