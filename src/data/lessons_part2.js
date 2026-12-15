// Lessons 11–18 (Unit 2 end, Unit 3: A1 Fluency, Unit 4: A2 Past/Future/Travel) — Bilingual RU & VI

export const LESSONS_PART_2 = [
  {
    id: 'l11-there-is-are',
    number: 11,
    unit: 'unit-2',
    title: { ru: 'There is / There are', vi: 'Cấu trúc There is / There are' },
    subtitle: { ru: 'Как сказать, что где-то что-то находится', vi: 'Cách nói «Có cái gì đó ở đâu đó»' },
    icon: '📍',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 37', vi: 'Langmaster & Elight + Murphy Unit 37' },
    theory: {
      summary: {
        ru: 'Когда говорим, что в каком-то месте что-то есть, начинаем с There is (ед. ч.) или There are (мн. ч.).',
        vi: 'Khi muốn nói «ở nơi nào đó có cái gì», câu tiếng Anh luôn bắt đầu bằng There is (số ít) hoặc There are (số nhiều).'
      },
      formula: 'There is + a/an + singular   |   There are + plural',
      rules: {
        ru: [
          'Переводим с конца: «There is a park near my house» = «Рядом с домом есть парк».',
          "Отрицание: There isn't / There aren't. Вопрос: Is there ...? Are there ...?"
        ],
        vi: [
          'KHÔNG dùng «Have» ở đầu câu (tránh dịch từng chữ kiểu «In my room have a bed» → phải là «There is a bed in my room»!).',
          "Phủ định: There isn't / There aren't. Câu hỏi: Is there ...? Are there ...?"
        ]
      },
      nativeTip: {
        ru: 'В устной речи «There is» почти всегда сокращают до «There\'s».',
        vi: 'Mẹo cực quan trọng cho người Việt: đừng dùng «Have» để tả có gì ở đâu — luôn dùng «There is / There are»!'
      },
      examples: [
        { en: 'There is a book on the table.', ru: 'На столе есть книга.', vi: 'Có một cuốn sách ở trên bàn.' },
        { en: 'There are many interesting places here.', ru: 'Здесь много интересных мест.', vi: 'Ở đây có rất nhiều nơi thú vị.' },
        { en: 'Is there a cafe near here?', ru: 'Здесь рядом есть кафе?', vi: 'Gần đây có quán cà phê nào không?' }
      ]
    },
    exercises: [
      { id: 'l11-1', type: 'tiles', ru: 'На столе есть чашка кофе.', vi: 'Trên bàn có một tách cà phê.', en: 'There is a cup of coffee on the table', distractors: ['are', 'an', 'in'] },
      { id: 'l11-2', type: 'choice', ru: 'Какой вариант правильный?', vi: 'Câu nào đúng ngữ pháp?', en: 'There are two windows in the room', options: ['There is two windows in the room', 'There are two windows in the room', 'Have two windows in the room', 'It is two windows in the room'] },
      { id: 'l11-3', type: 'tiles', ru: 'Здесь есть одна проблема.', vi: 'Có một vấn đề ở đây.', en: 'There is one problem here', distractors: ['are', 'a', 'it'] },
      { id: 'l11-4', type: 'listen', ru: 'В этом городе много парков.', vi: 'Thành phố này có rất nhiều công viên.', en: 'There are many parks in this city', alt: ['There are a lot of parks in this city'], distractors: ['is', 'much', 'on'] },
      { id: 'l11-5', type: 'typing', ru: 'Рядом с моим домом есть магазин.', vi: 'Gần nhà tôi có một cửa hàng.', en: 'There is a shop near my house', alt: ['There is a store near my house'] },
      { id: 'l11-6', type: 'tiles', ru: 'Есть какие-нибудь вопросы?', vi: 'Có câu hỏi nào không?', en: 'Are there any questions?', distractors: ['Is', 'some', 'Do'] },
      { id: 'l11-7', type: 'typing', ru: 'В холодильнике нет молока.', vi: 'Trong tủ lạnh không còn sữa.', en: "There isn't any milk in the fridge", alt: ['There is no milk in the fridge', 'There is not any milk in the fridge'] }
    ]
  },

  // ==================== UNIT 3 ====================
  {
    id: 'l12-pronouns',
    number: 12,
    unit: 'unit-3',
    title: { ru: 'Местоимения: my/his/this/those', vi: 'Đại từ sở hữu & chỉ định' },
    subtitle: { ru: 'Чьё это и где находится (близко / далеко)', vi: 'my/his/her/their và this/that/these/those' },
    icon: '👉',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 60, 74', vi: 'Langmaster & Elight + Murphy Unit 60, 74' },
    theory: {
      summary: {
        ru: 'Притяжательные местоимения показывают принадлежность (my, your, his, her, our, their), а указательные — расстояние и число.',
        vi: 'Tính từ sở hữu (my, his, her, our, their) đứng trước danh từ; this/these chỉ vật gần, that/those chỉ vật xa.'
      },
      formula: 'Near: this (1) / these (2+)   |   Far: that (1) / those (2+)',
      rules: {
        ru: [
          'После my, his, her, our, their артикль НЕ ставится: my car (НЕ my a car).',
          'this / that + ед. ч. (is); these / those + мн. ч. (are).'
        ],
        vi: [
          'Sau my, his, her, our, their KHÔNG dùng mạo từ a/an/the: my car.',
          'this / that đi với số ít (is); these / those đi với số nhiều (are).'
        ]
      },
      examples: [
        { en: 'This is my phone.', ru: 'Это мой телефон.', vi: 'Đây là điện thoại của tôi.' },
        { en: 'Those people are very friendly.', ru: 'Те люди очень дружелюбные.', vi: 'Những người kia rất thân thiện.' },
        { en: 'I like her new apartment.', ru: 'Мне нравится её новая квартира.', vi: 'Tôi thích căn hộ mới của cô ấy.' }
      ]
    },
    exercises: [
      { id: 'l12-1', type: 'tiles', ru: 'Это мой лучший друг.', vi: 'Đây là người bạn thân nhất của tôi.', en: 'This is my best friend', distractors: ['These', 'are', 'a'] },
      { id: 'l12-2', type: 'choice', ru: 'Выбери правильную фразу: «Эти упражнения очень полезные».', vi: 'Chọn câu đúng: «Những bài tập này rất hữu ích».', en: 'These exercises are very useful', options: ['This exercises are very useful', 'These exercises is very useful', 'These exercises are very useful', 'Those exercise are very useful'] },
      { id: 'l12-3', type: 'tiles', ru: 'Мне нравится их новый проект.', vi: 'Tôi thích dự án mới của họ.', en: 'I like their new project', distractors: ['there', 'they', 'a'] },
      { id: 'l12-4', type: 'listen', ru: 'Где её ключи?', vi: 'Chìa khoá của cô ấy ở đâu?', en: 'Where are her keys?', distractors: ['is', 'she', 'his'] },
      { id: 'l12-5', type: 'typing', ru: 'Его машина очень быстрая.', vi: 'Xe hơi của anh ấy rất nhanh.', en: 'His car is very fast' },
      { id: 'l12-6', type: 'typing', ru: 'Те книги очень интересные.', vi: 'Những cuốn sách kia rất hay.', en: 'Those books are very interesting' },
      { id: 'l12-7', type: 'typing', ru: 'Наш учитель объясняет всё очень понятно.', vi: 'Giáo viên của chúng tôi giải thích mọi thứ rất rõ ràng.', en: 'Our teacher explains everything very clearly' }
    ]
  },
  {
    id: 'l13-modal-can',
    number: 13,
    unit: 'unit-3',
    title: { ru: 'Модальный глагол Can', vi: 'Động từ khuyết thiếu Can' },
    subtitle: { ru: 'Умения, возможности и вежливые просьбы', vi: 'Khả năng, kỹ năng và lời nhờ vả lịch sự' },
    icon: '💪',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 30', vi: 'Langmaster & Elight + Murphy Unit 30' },
    theory: {
      summary: {
        ru: 'Can одинаков для всех лиц (без -s!), после него НЕ ставится «to», и ему не нужны do/does.',
        vi: 'Can (có thể / biết làm gì) giữ nguyên cho mọi ngôi (không thêm -s), không dùng «to» và không mượn do/does.'
      },
      formula: "+ S + can + V1   |   - S + can't + V1   |   ? Can + S + V1?",
      rules: {
        ru: [
          'He can swim — Он умеет плавать (НЕ He cans to swim!).',
          'Вежливая просьба: Can you help me, please?'
        ],
        vi: [
          'He can swim — Anh ấy biết bơi (KHÔNG nói He cans to swim!).',
          'Nhờ vả lịch sự: Can you help me, please?'
        ]
      },
      examples: [
        { en: 'I can speak English.', ru: 'Я умею говорить по-английски.', vi: 'Tôi có thể nói tiếng Anh.' },
        { en: "She can't come today.", ru: 'Она не может прийти сегодня.', vi: 'Hôm nay cô ấy không thể đến.' },
        { en: 'Can you help me, please?', ru: 'Можешь помочь мне, пожалуйста?', vi: 'Bạn có thể giúp tôi được không?' }
      ]
    },
    exercises: [
      { id: 'l13-1', type: 'tiles', ru: 'Ты можешь мне помочь?', vi: 'Bạn có thể giúp tôi không?', en: 'Can you help me?', distractors: ['Do', 'to', 'helps'] },
      { id: 'l13-2', type: 'choice', ru: 'Найди правильный вариант: «Он умеет водить машину».', vi: 'Chọn câu đúng: «Anh ấy biết lái ô tô».', en: 'He can drive a car', options: ['He cans drive a car', 'He can to drive a car', 'He can drive a car', 'He is can drive a car'] },
      { id: 'l13-3', type: 'tiles', ru: 'Я не могу найти свои ключи.', vi: 'Tôi không thể tìm thấy chìa khoá của mình.', en: "I can't find my keys", alt: ['I cannot find my keys'], distractors: ["don't", 'to', 'am'] },
      { id: 'l13-4', type: 'listen', ru: 'Мы можем сделать это вместе.', vi: 'Chúng ta có thể làm điều đó cùng nhau.', en: 'We can do it together', distractors: ['to', 'does', 'are'] },
      { id: 'l13-5', type: 'typing', ru: 'Она умеет очень хорошо готовить.', vi: 'Cô ấy nấu ăn rất giỏi.', en: 'She can cook very well' },
      { id: 'l13-6', type: 'typing', ru: 'Ты можешь повторить это, пожалуйста?', vi: 'Bạn có thể lặp lại điều đó được không?', en: 'Can you repeat it, please?', alt: ['Can you repeat that, please?'] },
      { id: 'l13-7', type: 'typing', ru: 'Он не может прийти сегодня.', vi: 'Hôm nay anh ấy không thể đến.', en: "He can't come today", alt: ['He cannot come today'] }
    ]
  },
  {
    id: 'l14-present-continuous',
    number: 14,
    unit: 'unit-3',
    title: { ru: 'Present Continuous: Прямо сейчас', vi: 'Hiện tại tiếp diễn: Ngay lúc này' },
    subtitle: { ru: 'am/is/are + V-ing против Present Simple', vi: 'am/is/are + V-ing so với Hiện tại đơn' },
    icon: '⏱️',
    isBoss: false,
    xpReward: 55,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Units 3–4', vi: 'Langmaster & Elight + Murphy Units 3–4' },
    theory: {
      summary: {
        ru: 'Present Simple — регулярные действия (обычно). Present Continuous — процесс, который происходит ПРЯМО СЕЙЧАС (now, at the moment).',
        vi: 'Hiện tại đơn dùng cho thói quen (mỗi ngày). Hiện tại tiếp diễn dùng cho việc ĐANG diễn ra ngay lúc này (now, right now).'
      },
      formula: 'Subject + am / is / are + V-ing',
      rules: {
        ru: [
          'Обязательны оба элемента: am/is/are + глагол с -ing!',
          'I work every day (обычно) vs I am working right now (прямо сейчас).'
        ],
        vi: [
          'Luôn cần ĐỦ 2 phần: am/is/are + động từ thêm -ing!',
          'I work every day (thói quen) vs I am working right now (ngay lúc này).'
        ]
      },
      examples: [
        { en: 'I am learning English right now.', ru: 'Я учу английский прямо сейчас.', vi: 'Ngay lúc này tôi đang học tiếng Anh.' },
        { en: 'What are you doing?', ru: 'Что ты сейчас делаешь?', vi: 'Bạn đang làm gì thế?' },
        { en: 'She is reading an interesting book.', ru: 'Она сейчас читает интересную книгу.', vi: 'Cô ấy đang đọc một cuốn sách thú vị.' }
      ]
    },
    exercises: [
      { id: 'l14-1', type: 'tiles', ru: 'Что ты делаешь прямо сейчас?', vi: 'Bạn đang làm gì ngay lúc này?', en: 'What are you doing right now?', distractors: ['do', 'is', 'does'] },
      { id: 'l14-2', type: 'choice', ru: 'Как сказать «Он сейчас работает»?', vi: 'Nói «Bây giờ anh ấy đang làm việc» thế nào?', en: 'He is working now', options: ['He working now', 'He works now', 'He is working now', 'He does working now'] },
      { id: 'l14-3', type: 'tiles', ru: 'Я жду тебя.', vi: 'Tôi đang đợi bạn.', en: 'I am waiting for you', alt: ["I'm waiting for you"], distractors: ['wait', 'is', 'to'] },
      { id: 'l14-4', type: 'listen', ru: 'Они сейчас смотрят фильм.', vi: 'Bây giờ họ đang xem phim.', en: 'They are watching a movie now', alt: ["They're watching a movie now", 'They are watching a film now'], distractors: ['watch', 'is', 'do'] },
      { id: 'l14-5', type: 'typing', ru: 'Она не спит сейчас.', vi: 'Bây giờ cô ấy không đang ngủ.', en: "She isn't sleeping now", alt: ['She is not sleeping now', "She's not sleeping now"] },
      { id: 'l14-6', type: 'typing', ru: 'Мы слушаем музыку в данный момент.', vi: 'Hiện tại chúng tôi đang nghe nhạc.', en: 'We are listening to music at the moment', alt: ["We're listening to music at the moment"] },
      { id: 'l14-7', type: 'typing', ru: 'Я обычно пью кофе утром, но сейчас пью чай.', vi: 'Tôi thường uống cà phê buổi sáng, nhưng bây giờ tôi đang uống trà.', en: 'I usually drink coffee in the morning, but now I am drinking tea', alt: ["I usually drink coffee in the morning, but I'm drinking tea now", 'I usually drink coffee in the morning, but I am drinking tea now'] }
    ]
  },
  {
    id: 'l15-final-boss',
    number: 15,
    unit: 'unit-3',
    title: { ru: 'БОСС: Экзамен уровня A1', vi: 'THI THỬ: Tốt nghiệp trình độ A1' },
    subtitle: { ru: 'Большая контрольная по всему модулю A0–A1', vi: 'Tổng hợp toàn bộ kiến thức nền tảng A0–A1' },
    icon: '🏆',
    isBoss: true,
    xpReward: 130,
    playlistHint: { ru: 'Итоговая контрольная A1', vi: 'Bài kiểm tra tổng kết A1' },
    theory: {
      summary: {
        ru: 'Главное испытание блока A1: Present Simple, to be, There is/are, can и Present Continuous в одном тесте.',
        vi: 'Bài thi quan trọng của chặng A1: kết hợp Hiện tại đơn, to be, There is/are, can và Hiện tại tiếp diễn.'
      },
      formula: 'Present Simple  +  to be  +  There is/are  +  Can  +  Present Continuous',
      rules: {
        ru: [
          'Сначала определяй время: регулярно (Simple) или прямо сейчас (Continuous)?',
          'Затем проверяй: действие (do/does) или состояние (am/is/are)?'
        ],
        vi: [
          'Bước 1: Việc lặp lại (Simple) hay đang diễn ra (Continuous)?',
          'Bước 2: Có động từ hành động (do/does) hay trạng thái (am/is/are)?'
        ]
      },
      examples: [
        { en: 'I work from home, and right now I am preparing for a meeting.', ru: 'Я работаю из дома, и прямо сейчас готовлюсь к встрече.', vi: 'Tôi làm việc tại nhà, và ngay lúc này tôi đang chuẩn bị cho một cuộc họp.' }
      ]
    },
    exercises: [
      { id: 'l15-1', type: 'typing', ru: 'Он работает в большой компании.', vi: 'Anh ấy làm việc cho một công ty lớn.', en: 'He works in a big company' },
      { id: 'l15-2', type: 'typing', ru: 'Ты согласен с этой идеей?', vi: 'Bạn có đồng ý với ý tưởng này không?', en: 'Do you agree with this idea?' },
      { id: 'l15-3', type: 'typing', ru: 'Она сейчас не дома, она на работе.', vi: 'Bây giờ cô ấy không ở nhà, cô ấy đang ở chỗ làm.', en: "She isn't at home now, she is at work", alt: ['She is not at home now, she is at work', "She isn't at home now, she's at work"] },
      { id: 'l15-4', type: 'listen', ru: 'В этом районе есть хороший спортзал.', vi: 'Trong khu vực này có một phòng gym tốt.', en: 'There is a good gym in this area', distractors: ['are', 'an', 'on'] },
      { id: 'l15-5', type: 'choice', ru: 'Найди правильное предложение:', vi: 'Chọn câu đúng:', en: "He doesn't know where they are going", options: ["He don't know where they are going", "He doesn't knows where they are going", "He doesn't know where they are going", "He isn't know where they are going"] },
      { id: 'l15-6', type: 'typing', ru: 'Ты можешь объяснить это правило ещё раз?', vi: 'Bạn có thể giải thích quy tắc này lần nữa không?', en: 'Can you explain this rule again?', alt: ['Can you explain this rule one more time?'] },
      { id: 'l15-7', type: 'typing', ru: 'Что они сейчас обсуждают?', vi: 'Bây giờ họ đang thảo luận điều gì?', en: 'What are they discussing now?', alt: ['What are they discussing right now?'] },
      { id: 'l15-8', type: 'typing', ru: 'Я действительно хочу говорить по-английски свободно.', vi: 'Tôi thực sự muốn nói tiếng Anh trôi chảy.', en: 'I really want to speak English fluently' }
    ]
  },

  // ==================== UNIT 4 (A2 EXPANSION) ====================
  {
    id: 'l16-past-simple',
    number: 16,
    unit: 'unit-4',
    title: { ru: 'Past Simple: Прошедшее время', vi: 'Quá khứ đơn: Kể chuyện đã qua' },
    subtitle: { ru: 'Правильные (-ed), неправильные глаголы и did / didn\'t', vi: 'Động từ có quy tắc (-ed), bất quy tắc & did / didn\'t' },
    icon: '⏳',
    isBoss: false,
    xpReward: 65,
    playlistHint: { ru: 'Murphy Units 11–12 + Oxford 3000 Core', vi: 'Murphy Units 11–12 + Oxford 3000 Core' },
    theory: {
      summary: {
        ru: 'Past Simple используется для завершённых действий в прошлом (yesterday, last week, two days ago).',
        vi: 'Thì Quá khứ đơn dùng cho hành động đã xảy ra và kết thúc trong quá khứ (yesterday, last week, ago).'
      },
      formula: "+ S + V2 / V-ed   |   - S + didn't + V1   |   ? Did + S + V1?",
      rules: {
        ru: [
          'Правильные глаголы + -ed: work → worked, watch → watched.',
          'Топ неправильных: go → went, see → saw, buy → bought, have → had, do → did.',
          "После did / didn't глагол возвращается в 1-ю форму: Did you go? (НЕ Did you went?)."
        ],
        vi: [
          'Động từ có quy tắc thêm -ed: work → worked, watch → watched.',
          'Top động từ bất quy tắc hay dùng nhất: go → went, see → saw, buy → bought, have → had.',
          "Sau did / didn't động từ quay về nguyên mẫu: Did you go? (KHÔNG nói Did you went?)."
        ]
      },
      nativeTip: {
        ru: 'Не зубри таблицу из 200 неправильных глаголов сразу — 15 самых частых (went, saw, did, had, made, got, said, came) покрывают 80% речи!',
        vi: 'Mẹo học nhanh: Chỉ cần thuộc 15 động từ bất quy tắc phổ biến nhất (went, saw, did, had, got, bought...) là bạn đã nói được 80% chuyện quá khứ!'
      },
      examples: [
        { en: 'We went to a nice cafe yesterday.', ru: 'Мы ходили в хорошее кафе вчера.', vi: 'Hôm qua chúng tôi đã đi đến một quán cà phê đẹp.' },
        { en: "I didn't see your message.", ru: 'Я не видел твоё сообщение.', vi: 'Tôi đã không thấy tin nhắn của bạn.' },
        { en: 'Did you enjoy the movie?', ru: 'Тебе понравился фильм?', vi: 'Bạn có thích bộ phim đó không?' }
      ]
    },
    exercises: [
      { id: 'l16-1', type: 'tiles', ru: 'Я работал очень усердно вчера.', vi: 'Hôm qua tôi đã làm việc rất chăm chỉ.', en: 'I worked very hard yesterday', distractors: ['work', 'did', 'was'] },
      { id: 'l16-2', type: 'choice', ru: 'Выбери правильный вопрос: «Ты ходил туда вчера?»', vi: 'Chọn câu hỏi đúng: «Hôm qua bạn có đến đó không?»', en: 'Did you go there yesterday?', options: ['Did you went there yesterday?', 'Do you went there yesterday?', 'Did you go there yesterday?', 'Were you go there yesterday?'] },
      { id: 'l16-3', type: 'tiles', ru: 'Мы купили билеты вчера вечером.', vi: 'Tối qua chúng tôi đã mua vé.', en: 'We bought tickets last night', distractors: ['buy', 'buyed', 'did'] },
      { id: 'l16-4', type: 'listen', ru: 'Я не понял этот вопрос.', vi: 'Tôi đã không hiểu câu hỏi đó.', en: "I didn't understand that question", alt: ['I did not understand that question', "I didn't understand this question"], distractors: ["don't", 'understood', 'was'] },
      { id: 'l16-5', type: 'typing', ru: 'Она видела тебя на прошлой неделе.', vi: 'Tuần trước cô ấy đã nhìn thấy bạn.', en: 'She saw you last week' },
      { id: 'l16-6', type: 'typing', ru: 'Что ты делал на выходных?', vi: 'Cuối tuần vừa rồi bạn đã làm gì?', en: 'What did you do on the weekend?', alt: ['What did you do at the weekend?', 'What did you do last weekend?'] },
      { id: 'l16-7', type: 'typing', ru: 'У нас был отличный ужин вместе.', vi: 'Chúng tôi đã có một bữa tối tuyệt vời cùng nhau.', en: 'We had a great dinner together' }
    ]
  },
  {
    id: 'l17-future-will-going',
    number: 17,
    unit: 'unit-4',
    title: { ru: 'Будущее: Will и Going to', vi: 'Tương lai: Will & Be going to' },
    subtitle: { ru: 'Планы, обещания и спонтанные решения', vi: 'Dự định, lời hứa và quyết định tức thì' },
    icon: '🌟',
    isBoss: false,
    xpReward: 65,
    playlistHint: { ru: 'Murphy Units 26–28 + Real English', vi: 'Murphy Units 26–28 + Real English' },
    theory: {
      summary: {
        ru: 'Для планов, которые ты уже решил заранее — «be going to». Для спонтанных решений, обещаний и прогнозов — «will».',
        vi: 'Dùng «be going to» cho kế hoạch đã dự định trước. Dùng «will» cho lời hứa, quyết định ngay lúc nói và dự đoán.'
      },
      formula: "Plan: am/is/are + going to + V1   |   Promise/Instant: will ('ll) / won't + V1",
      rules: {
        ru: [
          "I'm going to travel next month — Я собираюсь путешествовать в следующем месяце (план).",
          "I'll call you later — Я позвоню тебе позже (обещание). Отрицание: won't."
        ],
        vi: [
          "I'm going to travel next month — Tháng sau tôi định đi du lịch (kế hoạch sẵn).",
          "I'll call you later — Tôi sẽ gọi cho bạn sau (lời hứa). Phủ định: won't."
        ]
      },
      nativeTip: {
        ru: 'Носители почти всегда говорят «I\'ll» вместо полного «I will» и «gonna» вместо «going to» в быстрой речи.',
        vi: 'Khi nói nhanh, người bản xứ thường đọc «going to» thành «gonna» và «I will» thành «I\'ll».'
      },
      examples: [
        { en: 'I will call you tomorrow.', ru: 'Я позвоню тебе завтра.', vi: 'Ngày mai tôi sẽ gọi cho bạn.' },
        { en: 'We are going to visit Vietnam next year.', ru: 'Мы собираемся посетить Вьетнам в следующем году.', vi: 'Năm sau chúng tôi dự định sẽ đi thăm Việt Nam.' },
        { en: "Don't worry, everything will be fine.", ru: 'Не переживай, всё будет хорошо.', vi: 'Đừng lo, mọi thứ sẽ ổn thôi.' }
      ]
    },
    exercises: [
      { id: 'l17-1', type: 'tiles', ru: 'Я позвоню тебе позже.', vi: 'Tôi sẽ gọi cho bạn sau.', en: 'I will call you later', alt: ["I'll call you later"], distractors: ['going', 'to', 'am'] },
      { id: 'l17-2', type: 'choice', ru: 'Как сказать про готовый план: «Мы собираемся поужинать в ресторане»?', vi: 'Chọn câu diễn tả kế hoạch có sẵn:', en: 'We are going to have dinner at a restaurant', options: ['We going to have dinner at a restaurant', 'We are going to have dinner at a restaurant', 'We will going to have dinner at a restaurant', 'We are go to have dinner at a restaurant'] },
      { id: 'l17-3', type: 'tiles', ru: 'Всё будет хорошо.', vi: 'Mọi thứ sẽ ổn thôi.', en: 'Everything will be fine', alt: ['Everything will be good', 'Everything will be okay'], distractors: ['is', 'to', 'going'] },
      { id: 'l17-4', type: 'listen', ru: 'Мы собираемся путешествовать вместе.', vi: 'Chúng tôi dự định sẽ đi du lịch cùng nhau.', en: 'We are going to travel together', alt: ["We're going to travel together"], distractors: ['will', 'travelling', 'do'] },
      { id: 'l17-5', type: 'typing', ru: 'Я не забуду это.', vi: 'Tôi sẽ không quên điều này.', en: "I won't forget it", alt: ['I will not forget it', "I won't forget this"] },
      { id: 'l17-6', type: 'typing', ru: 'Что ты собираешься делать завтра?', vi: 'Ngày mai bạn định làm gì?', en: 'What are you going to do tomorrow?' },
      { id: 'l17-7', type: 'typing', ru: 'Ты поможешь мне с этим?', vi: 'Bạn sẽ giúp tôi việc này chứ?', en: 'Will you help me with this?', alt: ['Will you help me with it?'] }
    ]
  },
  {
    id: 'l18-a2-boss',
    number: 18,
    unit: 'unit-4',
    title: { ru: 'БОСС A2: Живое общение и Путешествия', vi: 'THI THỬ A2: Giao tiếp & Du lịch thực tế' },
    subtitle: { ru: 'Реальные диалоги: кафе, аэропорт, планы и истории', vi: 'Hội thoại thực tế: quán cà phê, du lịch, quá khứ & tương lai' },
    icon: '✈️',
    isBoss: true,
    xpReward: 160,
    playlistHint: { ru: 'Финал A2 • Real-Life Fluency', vi: 'Chung kết A2 • Giao tiếp tự tin' },
    theory: {
      summary: {
        ru: 'Финальный экзамен LumaSpeak A2! Объединяем все 3 времени (Past, Present, Future) и живые фразы для путешествий и общения.',
        vi: 'Thử thách cuối cùng của LumaSpeak A2! Tổng hợp cả 3 thì (Quá khứ, Hiện tại, Tương lai) và các mẫu câu giao tiếp thực tế.'
      },
      formula: 'Past (did/V2)  +  Present (do/is/V-ing)  +  Future (will / going to)  +  Polite English',
      rules: {
        ru: [
          'В кафе/магазине вежливо говорить «I would like...» (Я бы хотел...) вместо резкого «I want...».',
          'Переключайся свободно между прошлым, настоящим и будущим!'
        ],
        vi: [
          'Khi gọi đồ ở quán, dùng «I would like...» (Tôi muốn gọi...) nghe lịch sự hơn nhiều so với «I want...».',
          'Tự tin chuyển đổi linh hoạt giữa quá khứ, hiện tại và tương lai!'
        ]
      },
      examples: [
        { en: 'I would like a cup of coffee, please.', ru: 'Я бы хотел чашку кофе, пожалуйста.', vi: 'Cho tôi một tách cà phê nhé.' },
        { en: 'We arrived yesterday and tomorrow we are going to explore the city.', ru: 'Мы приехали вчера, а завтра собираемся исследовать город.', vi: 'Hôm qua chúng tôi mới đến, và ngày mai chúng tôi định đi khám phá thành phố.' }
      ]
    },
    exercises: [
      { id: 'l18-1', type: 'tiles', ru: 'Я бы хотел чашку кофе, пожалуйста.', vi: 'Cho tôi một tách cà phê nhé.', en: 'I would like a cup of coffee, please', alt: ["I'd like a cup of coffee, please"], distractors: ['want', 'am', 'an'] },
      { id: 'l18-2', type: 'typing', ru: 'Извините, сколько это стоит?', vi: 'Xin lỗi, cái này giá bao nhiêu?', en: 'Excuse me, how much is this?', alt: ['Excuse me, how much does it cost?', 'Excuse me, how much is it?'] },
      { id: 'l18-3', type: 'listen', ru: 'Мы приехали в этот город вчера.', vi: 'Hôm qua chúng tôi đã đến thành phố này.', en: 'We arrived in this city yesterday', distractors: ['arrive', 'are', 'at'] },
      { id: 'l18-4', type: 'typing', ru: 'Завтра мы собираемся пойти на пляж.', vi: 'Ngày mai chúng tôi dự định sẽ đi biển.', en: 'Tomorrow we are going to go to the beach', alt: ['We are going to go to the beach tomorrow', "We're going to the beach tomorrow", 'Tomorrow we are going to the beach'] },
      { id: 'l18-5', type: 'choice', ru: 'Выбери самую естественную фразу для знакомства:', vi: 'Chọn câu nói tự nhiên nhất khi gặp gỡ:', en: 'It is so nice to meet you!', options: ['I very happy meet you!', 'It is so nice to meet you!', 'It does nice to meet you!', 'Nice to meeting you yesterday!'] },
      { id: 'l18-6', type: 'typing', ru: 'Ты можешь говорить немного медленнее, пожалуйста?', vi: 'Bạn có thể nói chậm hơn một chút được không?', en: 'Can you speak a bit slower, please?', alt: ['Can you speak a little slower, please?', 'Could you speak a bit slower, please?', 'Can you speak more slowly, please?'] },
      { id: 'l18-7', type: 'typing', ru: 'Мы учим английский вместе каждый день.', vi: 'Chúng tôi học tiếng Anh cùng nhau mỗi ngày.', en: 'We learn English together every day', alt: ['We study English together every day'] },
      { id: 'l18-8', type: 'typing', ru: 'Я уверен, что скоро мы будем говорить свободно.', vi: 'Tôi chắc chắn rằng chúng ta sẽ sớm nói trôi chảy.', en: 'I am sure that we will speak fluently soon', alt: ["I'm sure we will speak fluently soon", 'I am sure we will speak fluently soon', "I'm sure that we will speak fluently soon"] }
    ]
  }
];
