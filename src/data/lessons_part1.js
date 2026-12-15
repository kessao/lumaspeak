// Lessons 1–10 (Unit 1: Present Simple & Unit 2: to be + Do vs Be) — Bilingual RU & VI

export const LESSONS_PART_1 = [
  {
    id: 'l1-ps-base',
    number: 1,
    unit: 'unit-1',
    title: { ru: 'Present Simple: Старт', vi: 'Hiện tại đơn: Khởi đầu' },
    subtitle: { ru: 'I, we, you, they + базовые глаголы Oxford 3000', vi: 'I, we, you, they + động từ cốt lõi Oxford 3000' },
    icon: '🚀',
    isBoss: false,
    xpReward: 40,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 2', vi: 'Langmaster & Elight + Murphy Unit 2' },
    theory: {
      summary: {
        ru: 'В английском строгий порядок слов: сначала КТО (подлежащее), потом ЧТО ДЕЛАЕТ (глагол), затем всё остальное.',
        vi: 'Tiếng Anh có trật tự từ cố định: Chủ ngữ (Ai) + Động từ (Làm gì) + Tân ngữ / Trạng từ.'
      },
      formula: 'I / We / You / They + V1 (bare verb)',
      rules: {
        ru: [
          'С I, we, you, they глагол стоит в начальной форме — ничего не добавляем.',
          'Не ставь am / is / are перед обычным глаголом действия! Говори «I work», а не «I am work».',
          '«Очень хорошо» в конце фразы — «very well».'
        ],
        vi: [
          'Với I, we, you, they: giữ nguyên động từ nguyên mẫu (không thêm s/es).',
          'KHÔNG dùng am / is / are trước động từ thường! Nói «I work», không nói «I am work».',
          'Trạng từ chỉ tần suất (every day) thường đứng ở cuối câu.'
        ]
      },
      nativeTip: {
        ru: 'По словарю Oxford 3000 глаголы work, know, live, want, like, speak покрывают до 40% базовых бытовых фраз.',
        vi: 'Mẹo cho người Việt: Hãy đọc rõ phụ âm cuối của từ (work /k/, live /v/, speak /k/) để người bản xứ hiểu ngay lập tức!'
      },
      examples: [
        { en: 'I work here.', ru: 'Я работаю здесь.', vi: 'Tôi làm việc ở đây.' },
        { en: 'We live in this city.', ru: 'Мы живём в этом городе.', vi: 'Chúng tôi sống ở thành phố này.' },
        { en: 'I understand you very well.', ru: 'Я понимаю тебя очень хорошо.', vi: 'Tôi hiểu bạn rất rõ.' },
        { en: 'They speak English.', ru: 'Они говорят по-английски.', vi: 'Họ nói tiếng Anh.' }
      ]
    },
    exercises: [
      { id: 'l1-1', type: 'tiles', ru: 'Я работаю здесь.', vi: 'Tôi làm việc ở đây.', en: 'I work here', distractors: ['am', 'works', 'there'] },
      { id: 'l1-2', type: 'tiles', ru: 'Я понимаю тебя.', vi: 'Tôi hiểu bạn.', en: 'I understand you', distractors: ['am', 'understands', 'me'] },
      { id: 'l1-3', type: 'choice', ru: 'Выбери правильный перевод: «Мы живём в этом городе».', vi: 'Chọn câu đúng: «Chúng tôi sống ở thành phố này».', en: 'We live in this city', options: ['We live in this city', 'We are live in this city', 'We lives in this city', 'We living in this city'] },
      { id: 'l1-4', type: 'listen', ru: 'Они говорят по-английски.', vi: 'Họ nói tiếng Anh.', en: 'They speak English', distractors: ['speaks', 'are', 'Russian'] },
      { id: 'l1-5', type: 'typing', ru: 'Я знаю это очень хорошо.', vi: 'Tôi biết điều này rất rõ.', en: 'I know it very well', alt: ['I know this very well'] },
      { id: 'l1-6', type: 'tiles', ru: 'Мне нравится эта идея.', vi: 'Tôi thích ý tưởng này.', en: 'I like this idea', distractors: ['likes', 'am', 'that'] },
      { id: 'l1-7', type: 'typing', ru: 'Ты помогаешь мне каждый день.', vi: 'Bạn giúp tôi mỗi ngày.', en: 'You help me every day' },
      { id: 'l1-8', type: 'typing', ru: 'Мы изучаем английский онлайн.', vi: 'Chúng tôi học tiếng Anh trực tuyến.', en: 'We learn English online', alt: ['We study English online'] }
    ]
  },
  {
    id: 'l2-ps-hesheit',
    number: 2,
    unit: 'unit-1',
    title: { ru: 'He, She, It и окончание -s', vi: 'He, She, It và đuôi -s / -es' },
    subtitle: { ru: 'Главное правило 3-го лица + артикли a/an', vi: 'Quy tắc ngôi thứ 3 số ít + mạo từ a/an' },
    icon: '✨',
    isBoss: false,
    xpReward: 45,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 2', vi: 'Langmaster & Elight + Murphy Unit 2' },
    theory: {
      summary: {
        ru: 'Когда говорим о нём (he), о ней (she) или об этом (it) в утверждении, к глаголу добавляется -s / -es.',
        vi: 'Khi chủ ngữ là he (anh ấy), she (cô ấy) hoặc it (nó) ở câu khẳng định, động từ BẮT BUỘC thêm -s hoặc -es.'
      },
      formula: 'He / She / It + V + s / es   (have → has)',
      rules: {
        ru: [
          'work → works, live → lives, know → knows.',
          'После шипящих и -o добавляем -es: go → goes, watch → watches.',
          'Согласная + y → ies: study → studies. Исключение: have → has!',
          'Перед исчисляемым существительным в ед. ч. ставим артикль a / an: a car, an idea.'
        ],
        vi: [
          'Đa số động từ thêm -s: work → works, live → lives.',
          'Tận cùng o, s, ch, sh, x thêm -es: go → goes, watch → watches.',
          'Phụ âm + y đổi thành -ies: study → studies. Đặc biệt: have → has!',
          'Trước danh từ đếm được số ít luôn cần mạo từ a / an: a car, an idea.'
        ]
      },
      nativeTip: {
        ru: 'В речи -s часто «проглатывают» — тренируйся произносить его чётко, это сразу выдаёт уверенный уровень.',
        vi: 'Người Việt rất hay quên đuôi -s khi nói vì tiếng Việt không chia động từ. Hãy nhấn nhẹ âm /s/ hoặc /z/ ở cuối: works, lives, studies!'
      },
      examples: [
        { en: 'He works in an office.', ru: 'Он работает в офисе.', vi: 'Anh ấy làm việc trong văn phòng.' },
        { en: 'She lives in London.', ru: 'Она живёт в Лондоне.', vi: 'Cô ấy sống ở Luân Đôn.' },
        { en: 'It helps me a lot.', ru: 'Это помогает мне очень сильно.', vi: 'Điều đó giúp tôi rất nhiều.' },
        { en: 'He has a good job.', ru: 'У него есть хорошая работа.', vi: 'Anh ấy có một công việc tốt.' }
      ]
    },
    exercises: [
      { id: 'l2-1', type: 'tiles', ru: 'Он работает здесь.', vi: 'Anh ấy làm việc ở đây.', en: 'He works here', distractors: ['work', 'is', 'working'] },
      { id: 'l2-2', type: 'choice', ru: 'Какая фраза грамматически верна?', vi: 'Câu nào đúng ngữ pháp?', en: 'She speaks English very well', options: ['She speak English very well', 'She speaks English very well', 'She is speak English very well', 'She speaking English very well'] },
      { id: 'l2-3', type: 'tiles', ru: 'У него есть машина.', vi: 'Anh ấy có một chiếc ô tô.', en: 'He has a car', distractors: ['have', 'an', 'is'] },
      { id: 'l2-4', type: 'listen', ru: 'Это действительно помогает мне.', vi: 'Nó thực sự giúp ích cho tôi.', en: 'It really helps me', distractors: ['help', 'is', 'my'] },
      { id: 'l2-5', type: 'typing', ru: 'Она живёт в большом городе.', vi: 'Cô ấy sống ở một thành phố lớn.', en: 'She lives in a big city' },
      { id: 'l2-6', type: 'tiles', ru: 'Он изучает английский каждый день.', vi: 'Anh ấy học tiếng Anh mỗi ngày.', en: 'He studies English every day', distractors: ['study', 'studys', 'is'] },
      { id: 'l2-7', type: 'typing', ru: 'У неё есть интересная идея.', vi: 'Cô ấy có một ý tưởng thú vị.', en: 'She has an interesting idea' },
      { id: 'l2-8', type: 'typing', ru: 'Он смотрит эти видео каждый день.', vi: 'Anh ấy xem những video này mỗi ngày.', en: 'He watches these videos every day' }
    ]
  },
  {
    id: 'l3-want-need-to',
    number: 3,
    unit: 'unit-1',
    title: { ru: 'Два глагола: want to, need to', vi: 'Hai động từ liền nhau: want to, need to' },
    subtitle: { ru: 'Как связывать действия частицей to', vi: 'Cách nối hai hành động bằng «to»' },
    icon: '🔗',
    isBoss: false,
    xpReward: 45,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 54', vi: 'Langmaster & Elight + Murphy Unit 54' },
    theory: {
      summary: {
        ru: 'В английском два глагола подряд соединяются «мостиком» — частицей to. Окончание -s ставится только у первого глагола!',
        vi: 'Khi muốn nói «muốn làm gì / cần làm gì», ta dùng «to» để nối hai động từ. Đuôi -s chỉ chia ở động từ đầu tiên!'
      },
      formula: 'Subject + want(s) / need(s) / like(s) / try(ies) + to + V1',
      rules: {
        ru: [
          'I want to know — Я хочу знать. Второй глагол всегда чистый!',
          'He wants to work — Он хочет работать (НЕ «He wants to works»).',
          'need to = нужно, try to = стараться, plan to = планировать.'
        ],
        vi: [
          'I want to know — Tôi muốn biết. Động từ sau «to» luôn ở dạng nguyên mẫu!',
          'He wants to work — Anh ấy muốn làm việc (KHÔNG nói «He wants to works»).',
          'need to = cần, try to = cố gắng, plan to = dự định.'
        ]
      },
      nativeTip: {
        ru: 'В живой речи носители произносят «want to» слитно как «wanna» — но на письме всегда пиши «want to».',
        vi: 'Trong giao tiếp tự nhiên, người bản xứ hay đọc lướt «want to» thành «wanna», nhưng khi viết hãy luôn viết đầy đủ «want to».'
      },
      examples: [
        { en: 'I want to speak English fluently.', ru: 'Я хочу говорить по-английски свободно.', vi: 'Tôi muốn nói tiếng Anh trôi chảy.' },
        { en: 'She needs to find a job.', ru: 'Ей нужно найти работу.', vi: 'Cô ấy cần tìm một công việc.' },
        { en: 'We try to practice every day.', ru: 'Мы стараемся практиковаться каждый день.', vi: 'Chúng tôi cố gắng luyện tập mỗi ngày.' }
      ]
    },
    exercises: [
      { id: 'l3-1', type: 'tiles', ru: 'Я хочу выучить английский.', vi: 'Tôi muốn học tiếng Anh.', en: 'I want to learn English', distractors: ['wants', 'am', 'learning'] },
      { id: 'l3-2', type: 'choice', ru: 'Выбери верный вариант: «Он хочет пойти туда».', vi: 'Chọn câu đúng: «Anh ấy muốn đi đến đó».', en: 'He wants to go there', options: ['He want to go there', 'He wants go there', 'He wants to go there', 'He wants to goes there'] },
      { id: 'l3-3', type: 'tiles', ru: 'Мне нужно больше практики.', vi: 'Tôi cần thêm thực hành.', en: 'I need more practice', distractors: ['needs', 'to', 'am'] },
      { id: 'l3-4', type: 'listen', ru: 'Она хочет жить в другой стране.', vi: 'Cô ấy muốn sống ở một đất nước khác.', en: 'She wants to live in another country', distractors: ['want', 'lives', 'other'] },
      { id: 'l3-5', type: 'typing', ru: 'Мы хотим понять это правило.', vi: 'Chúng tôi muốn hiểu quy tắc này.', en: 'We want to understand this rule' },
      { id: 'l3-6', type: 'tiles', ru: 'Ему нужно найти хорошую работу.', vi: 'Anh ấy cần tìm một công việc tốt.', en: 'He needs to find a good job', distractors: ['need', 'finds', 'an'] },
      { id: 'l3-7', type: 'typing', ru: 'Я стараюсь говорить по-английски каждый день.', vi: 'Tôi cố gắng nói tiếng Anh mỗi ngày.', en: 'I try to speak English every day' },
      { id: 'l3-8', type: 'typing', ru: 'Она любит читать английские книги.', vi: 'Cô ấy thích đọc sách tiếng Anh.', en: 'She likes to read English books', alt: ['She loves to read English books', 'She likes reading English books'] }
    ]
  },
  {
    id: 'l4-ps-negative',
    number: 4,
    unit: 'unit-1',
    title: { ru: "Отрицания: don't и doesn't", vi: "Câu phủ định: don't và doesn't" },
    subtitle: { ru: 'Как сказать «не делаю» и «не делает»', vi: 'Cách nói «không làm gì» ở hiện tại đơn' },
    icon: '🚫',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 6', vi: 'Langmaster & Elight + Murphy Unit 6' },
    theory: {
      summary: {
        ru: "В Present Simple нельзя просто поставить «not» перед глаголом. Нужен помощник: don't (I/we/you/they) или doesn't (he/she/it).",
        vi: "Trong tiếng Anh không thể đặt «not» trực tiếp trước động từ thường. Cần trợ động từ don't (I/we/you/they) hoặc doesn't (he/she/it)."
      },
      formula: "I/We/You/They + don't + V1   |   He/She/It + doesn't + V1",
      rules: {
        ru: [
          "После doesn't окончание -s у глагола ИСЧЕЗАЕТ: He doesn't work.",
          "don't = do not, doesn't = does not.",
          "С глаголом have: She doesn't have time (а не doesn't has!)."
        ],
        vi: [
          "Sau doesn't, động từ chính TRỞ VỀ NGUYÊN MẪU (bỏ -s): He doesn't work.",
          "don't = do not, doesn't = does not (dùng viết tắt cho tự nhiên).",
          "Với have: She doesn't have time (KHÔNG nói doesn't has!)."
        ]
      },
      nativeTip: {
        ru: 'Представляй, что doesn\'t — это «магнит», который перетягивает букву -s с глагола на себя.',
        vi: 'Mẹo nhớ cực nhanh: «doesn\'t» đã có sẵn đuôi -es rồi nên động từ phía sau được nghỉ ngơi, không cần thêm -s nữa!'
      },
      examples: [
        { en: "I don't understand this word.", ru: 'Я не понимаю это слово.', vi: 'Tôi không hiểu từ này.' },
        { en: "He doesn't work here.", ru: 'Он не работает здесь.', vi: 'Anh ấy không làm việc ở đây.' },
        { en: "She doesn't have free time.", ru: 'У неё нет свободного времени.', vi: 'Cô ấy không có thời gian rảnh.' }
      ]
    },
    exercises: [
      { id: 'l4-1', type: 'tiles', ru: 'Я не знаю этого человека.', vi: 'Tôi không biết người này.', en: "I don't know this person", distractors: ["doesn't", 'not', 'am'] },
      { id: 'l4-2', type: 'choice', ru: 'Найди правильное отрицание: «Он не живёт здесь».', vi: 'Chọn câu phủ định đúng: «Anh ấy không sống ở đây».', en: "He doesn't live here", options: ["He don't live here", "He doesn't lives here", "He doesn't live here", 'He not live here'] },
      { id: 'l4-3', type: 'tiles', ru: 'Она не хочет ждать.', vi: 'Cô ấy không muốn chờ đợi.', en: "She doesn't want to wait", distractors: ["don't", 'wants', 'waiting'] },
      { id: 'l4-4', type: 'listen', ru: 'У нас нет этой проблемы.', vi: 'Chúng tôi không có vấn đề này.', en: "We don't have this problem", distractors: ["doesn't", 'has', 'are'] },
      { id: 'l4-5', type: 'typing', ru: 'Я не понимаю, почему это происходит.', vi: 'Tôi không hiểu tại sao điều đó xảy ra.', en: "I don't understand why it happens", alt: ['I do not understand why it happens'] },
      { id: 'l4-6', type: 'tiles', ru: 'У него нет свободного времени.', vi: 'Anh ấy không có thời gian rảnh.', en: "He doesn't have free time", distractors: ['has', "don't", 'a'] },
      { id: 'l4-7', type: 'typing', ru: 'Это не работает.', vi: 'Nó không hoạt động.', en: "It doesn't work", alt: ['It does not work'] },
      { id: 'l4-8', type: 'typing', ru: 'Они не говорят по-русски.', vi: 'Họ không nói tiếng Nga.', en: "They don't speak Russian", alt: ['They do not speak Russian'] }
    ]
  },
  {
    id: 'l5-ps-questions',
    number: 5,
    unit: 'unit-1',
    title: { ru: 'Вопросы: Do и Does', vi: 'Câu hỏi Yes/No: Do và Does' },
    subtitle: { ru: 'Как задавать общие вопросы в Present Simple', vi: 'Cách đặt câu hỏi với động từ thường' },
    icon: '❓',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 7', vi: 'Langmaster & Elight + Murphy Unit 7' },
    theory: {
      summary: {
        ru: 'Чтобы задать вопрос с действием, выносим помощника Do или Does в самое начало предложения!',
        vi: 'Để đặt câu hỏi «Bạn có ... không?», hãy đưa Do hoặc Does lên đầu câu!'
      },
      formula: 'Do + I/we/you/they + V1?   |   Does + he/she/it + V1?',
      rules: {
        ru: [
          'После Does основной глагол снова без -s! Does she live here?',
          'Do и Does в вопросе не переводятся — они включают «режим вопроса».',
          'Краткие ответы: Yes, I do / No, I don\'t. Yes, he does / No, he doesn\'t.'
        ],
        vi: [
          'Sau Does, động từ chính KHÔNG thêm -s: Does she live here?',
          'Trả lời ngắn lịch sự: Yes, I do / No, I don\'t. Yes, he does / No, he doesn\'t.',
          'Lên giọng nhẹ ở cuối câu hỏi Yes/No để nghe tự nhiên như người bản xứ!'
        ]
      },
      nativeTip: {
        ru: 'В английском почти всегда отвечают кратко «Yes, I do», а не просто сухое «Yes».',
        vi: 'Người bản xứ thường trả lời «Yes, I do» hoặc «No, I don\'t» thay vì chỉ nói cộc lốc «Yes/No».'
      },
      examples: [
        { en: 'Do you speak English?', ru: 'Ты говоришь по-английски?', vi: 'Bạn có nói tiếng Anh không?' },
        { en: 'Does he work in this company?', ru: 'Он работает в этой компании?', vi: 'Anh ấy có làm việc ở công ty này không?' },
        { en: 'Does it help you?', ru: 'Это помогает тебе?', vi: 'Nó có giúp ích cho bạn không?' }
      ]
    },
    exercises: [
      { id: 'l5-1', type: 'tiles', ru: 'Ты понимаешь меня?', vi: 'Bạn có hiểu tôi không?', en: 'Do you understand me?', distractors: ['Does', 'Are', 'understands'] },
      { id: 'l5-2', type: 'choice', ru: 'Выбери правильный вопрос: «Она живёт в Москве?»', vi: 'Chọn câu hỏi đúng: «Cô ấy có sống ở Moscow không?»', en: 'Does she live in Moscow?', options: ['Do she live in Moscow?', 'Does she lives in Moscow?', 'Does she live in Moscow?', 'Is she live in Moscow?'] },
      { id: 'l5-3', type: 'tiles', ru: 'Тебе нравится этот курс?', vi: 'Bạn có thích khoá học này không?', en: 'Do you like this course?', distractors: ['Does', 'Are', 'likes'] },
      { id: 'l5-4', type: 'listen', ru: 'Он часто путешествует?', vi: 'Anh ấy có hay đi du lịch không?', en: 'Does he often travel?', alt: ['Does he travel often?'], distractors: ['Do', 'travels', 'Is'] },
      { id: 'l5-5', type: 'typing', ru: 'У тебя есть свободное время?', vi: 'Bạn có thời gian rảnh không?', en: 'Do you have free time?' },
      { id: 'l5-6', type: 'tiles', ru: 'Это действительно работает?', vi: 'Cái này có thực sự hiệu quả không?', en: 'Does it really work?', distractors: ['Do', 'works', 'Is'] },
      { id: 'l5-7', type: 'typing', ru: 'Она хочет пойти с нами?', vi: 'Cô ấy có muốn đi cùng chúng ta không?', en: 'Does she want to go with us?' },
      { id: 'l5-8', type: 'typing', ru: 'Они знают правильный ответ?', vi: 'Họ có biết câu trả lời đúng không?', en: 'Do they know the right answer?', alt: ['Do they know the correct answer?'] }
    ]
  },
  {
    id: 'l6-ps-wh',
    number: 6,
    unit: 'unit-1',
    title: { ru: 'Специальные вопросы (Wh-)', vi: 'Câu hỏi có từ để hỏi (Wh-)' },
    subtitle: { ru: 'What, Where, Why, When, How, How often', vi: 'What, Where, Why, When, How, How often' },
    icon: '🧭',
    isBoss: false,
    xpReward: 55,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 7', vi: 'Langmaster & Elight + Murphy Unit 7' },
    theory: {
      summary: {
        ru: 'Специальный вопрос строится так же, как обычный — просто на самое первое место ставится вопросительное слово!',
        vi: 'Chỉ cần đặt từ để hỏi (What, Where, Why...) lên ngay trước «do / does» là xong!'
      },
      formula: 'Wh-word + do / does + Subject + V1?',
      rules: {
        ru: [
          'What (что), Where (где/куда), Why (почему), When (когда), How (как), How often (как часто).',
          'Не забывай do/does после Wh-слова: Where do you live? (НЕ Where you live?).'
        ],
        vi: [
          'What (cái gì), Where (ở đâu), Why (tại sao), When (khi nào), How (như thế nào), How often (bao lâu một lần).',
          'Đừng quên do/does ngay sau từ để hỏi: Where do you live? (KHÔNG nói Where you live?).'
        ]
      },
      nativeTip: {
        ru: 'В отличие от Yes/No вопросов, в Wh-вопросах интонация в конце идёт вниз.',
        vi: 'Khác với câu hỏi Yes/No, câu hỏi bắt đầu bằng What/Where/Why thường xuống giọng ở cuối câu.'
      },
      examples: [
        { en: 'Where do you live?', ru: 'Где ты живёшь?', vi: 'Bạn sống ở đâu?' },
        { en: 'What does he want?', ru: 'Чего он хочет?', vi: 'Anh ấy muốn gì?' },
        { en: 'How often do you practice English?', ru: 'Как часто ты практикуешь английский?', vi: 'Bạn luyện tiếng Anh bao lâu một lần?' }
      ]
    },
    exercises: [
      { id: 'l6-1', type: 'tiles', ru: 'Где ты работаешь?', vi: 'Bạn làm việc ở đâu?', en: 'Where do you work?', distractors: ['does', 'are', 'works'] },
      { id: 'l6-2', type: 'choice', ru: 'Какой вопрос задан правильно?', vi: 'Câu hỏi nào đúng?', en: 'Why does she think so?', options: ['Why she thinks so?', 'Why do she think so?', 'Why does she thinks so?', 'Why does she think so?'] },
      { id: 'l6-3', type: 'tiles', ru: 'Что ты думаешь об этом?', vi: 'Bạn nghĩ gì về điều này?', en: 'What do you think about it?', distractors: ['does', 'are', 'thinks'] },
      { id: 'l6-4', type: 'listen', ru: 'Как часто ты тренируешься?', vi: 'Bạn tập luyện thường xuyên thế nào?', en: 'How often do you train?', alt: ['How often do you exercise?'], distractors: ['does', 'are', 'trains'] },
      { id: 'l6-5', type: 'typing', ru: 'Где он живёт?', vi: 'Anh ấy sống ở đâu?', en: 'Where does he live?' },
      { id: 'l6-6', type: 'tiles', ru: 'Когда ты обычно встаёшь?', vi: 'Bạn thường thức dậy khi nào?', en: 'When do you usually get up?', distractors: ['does', 'are', 'gets'] },
      { id: 'l6-7', type: 'typing', ru: 'Почему ты хочешь выучить английский?', vi: 'Tại sao bạn muốn học tiếng Anh?', en: 'Why do you want to learn English?' },
      { id: 'l6-8', type: 'typing', ru: 'Что она обычно делает вечером?', vi: 'Cô ấy thường làm gì vào buổi tối?', en: 'What does she usually do in the evening?' }
    ]
  },
  {
    id: 'l7-boss-ps',
    number: 7,
    unit: 'unit-1',
    title: { ru: 'БОСС: Контрольная Present Simple', vi: 'THI THỬ: Tổng ôn Hiện tại đơn' },
    subtitle: { ru: 'Проверь автоматизм по всему Разделу 1', vi: 'Kiểm tra phản xạ toàn bộ Chặng 1' },
    icon: '👑',
    isBoss: true,
    xpReward: 100,
    playlistHint: { ru: 'Контрольная работа №1', vi: 'Bài kiểm tra số 1' },
    theory: {
      summary: {
        ru: 'Босс-уровень! Перемешаны утверждения, отрицания, общие и специальные вопросы в Present Simple.',
        vi: 'Thử thách tổng hợp! Trộn lẫn câu khẳng định, phủ định, câu hỏi Yes/No và Wh- ở thì Hiện tại đơn.'
      },
      formula: "+ V(s)   |   - don't / doesn't + V1   |   ? (Wh) + do / does + S + V1",
      rules: {
        ru: [
          'Смотри на подлежащее: he/she/it или I/we/you/they.',
          "Помни: does / doesn't забирает окончание -s себе."
        ],
        vi: [
          'Kiểm tra nhanh chủ ngữ: he/she/it hay I/we/you/they.',
          "Nhớ kỹ: đã có does / doesn't thì động từ chính KHÔNG thêm -s."
        ]
      },
      examples: [
        { en: "She works hard, but she doesn't have enough time.", ru: 'Она много работает, но у неё нет достаточно времени.', vi: 'Cô ấy làm việc chăm chỉ, nhưng cô ấy không có đủ thời gian.' },
        { en: 'Where does your friend live?', ru: 'Где живёт твой друг?', vi: 'Bạn của bạn sống ở đâu?' }
      ]
    },
    exercises: [
      { id: 'l7-1', type: 'typing', ru: 'Он не понимает это правило.', vi: 'Anh ấy không hiểu quy tắc này.', en: "He doesn't understand this rule" },
      { id: 'l7-2', type: 'typing', ru: 'Где ты обычно покупаешь продукты?', vi: 'Bạn thường mua đồ ăn ở đâu?', en: 'Where do you usually buy food?', alt: ['Where do you usually buy groceries?'] },
      { id: 'l7-3', type: 'listen', ru: 'Она хочет говорить по-английски без ошибок.', vi: 'Cô ấy muốn nói tiếng Anh không mắc lỗi.', en: 'She wants to speak English without mistakes', distractors: ['want', 'speaks', 'with'] },
      { id: 'l7-4', type: 'choice', ru: 'Найди единственное правильное предложение:', vi: 'Chọn câu duy nhất đúng ngữ pháp:', en: 'Does your brother play football?', options: ['Does your brother plays football?', 'Do your brother play football?', 'Does your brother play football?', 'Is your brother play football?'] },
      { id: 'l7-5', type: 'typing', ru: 'Мне действительно нравится этот результат.', vi: 'Tôi thực sự thích kết quả này.', en: 'I really like this result' },
      { id: 'l7-6', type: 'typing', ru: 'У неё нет машины.', vi: 'Cô ấy không có ô tô.', en: "She doesn't have a car" },
      { id: 'l7-7', type: 'typing', ru: 'Как часто ты смотришь фильмы на английском?', vi: 'Bạn có hay xem phim bằng tiếng Anh không?', en: 'How often do you watch movies in English?', alt: ['How often do you watch films in English?'] },
      { id: 'l7-8', type: 'typing', ru: 'Это занимает много времени?', vi: 'Việc đó có tốn nhiều thời gian không?', en: 'Does it take much time?', alt: ['Does it take a lot of time?'] },
      { id: 'l7-9', type: 'typing', ru: 'Мой друг живёт в другом городе.', vi: 'Bạn tôi sống ở một thành phố khác.', en: 'My friend lives in another city' },
      { id: 'l7-10', type: 'typing', ru: 'Почему он не хочет помочь нам?', vi: 'Tại sao anh ấy không muốn giúp chúng ta?', en: "Why doesn't he want to help us?", alt: ['Why does he not want to help us?'] }
    ]
  },

  // ==================== UNIT 2 ====================
  {
    id: 'l8-tobe-pos',
    number: 8,
    unit: 'unit-2',
    title: { ru: 'Глагол to be: am, is, are', vi: 'Động từ to be: am, is, are' },
    subtitle: { ru: 'Когда нет действия (Я дома, Он врач)', vi: 'Dùng trước tính từ, nghề nghiệp và nơi chốn' },
    icon: '🧱',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 1', vi: 'Langmaster & Elight + Murphy Unit 1' },
    theory: {
      summary: {
        ru: 'В русском мы говорим «Я счастлив» без глагола. В английском глагол ОБЯЗАТЕЛЕН — это связка to be: am, is, are.',
        vi: 'Trong tiếng Việt ta nói «Tôi mệt» không cần động từ. Nhưng tiếng Anh BẮT BUỘC phải có động từ to be: am, is, are!'
      },
      formula: "I am (I'm)   |   He/She/It is ('s)   |   We/You/They are ('re)",
      rules: {
        ru: [
          'Используй to be перед прилагательными (happy, busy, tired), местами (at home) и профессиями (a doctor).',
          'Перед профессией всегда ставь артикль a/an: He is a manager.'
        ],
        vi: [
          'Dùng to be trước tính từ (happy, busy, tired), vị trí (at home) và nghề nghiệp (a doctor).',
          'Trước nghề nghiệp số ít luôn cần a / an: He is a manager.'
        ]
      },
      nativeTip: {
        ru: 'Сокращения I\'m, She\'s, We\'re звучат намного естественнее в разговорной речи.',
        vi: 'Lỗi kinh điển của người Việt: bỏ quên «is/am/are» trước tính từ (nói «I very happy»). Hãy tập thói quen nói luôn cụm «I\'m happy», «It\'s good»!'
      },
      examples: [
        { en: 'I am at home now.', ru: 'Я дома сейчас.', vi: 'Bây giờ tôi đang ở nhà.' },
        { en: 'She is very kind.', ru: 'Она очень добрая.', vi: 'Cô ấy rất tốt bụng.' },
        { en: 'It is a great idea.', ru: 'Это отличная идея.', vi: 'Đó là một ý tưởng tuyệt vời.' },
        { en: 'We are ready.', ru: 'Мы готовы.', vi: 'Chúng tôi đã sẵn sàng.' }
      ]
    },
    exercises: [
      { id: 'l8-1', type: 'tiles', ru: 'Я готов.', vi: 'Tôi đã sẵn sàng.', en: 'I am ready', alt: ["I'm ready"], distractors: ['is', 'are', 'do'] },
      { id: 'l8-2', type: 'choice', ru: 'Выбери верный перевод: «Это очень важно».', vi: 'Chọn câu đúng: «Điều đó rất quan trọng».', en: 'It is very important', options: ['It very important', 'It are very important', 'It is very important', 'It does very important'] },
      { id: 'l8-3', type: 'tiles', ru: 'Он хороший программист.', vi: 'Anh ấy là một lập trình viên giỏi.', en: 'He is a good programmer', alt: ["He's a good programmer"], distractors: ['are', 'am', 'an'] },
      { id: 'l8-4', type: 'listen', ru: 'Мы сейчас на работе.', vi: 'Bây giờ chúng tôi đang ở chỗ làm.', en: 'We are at work now', alt: ["We're at work now"], distractors: ['is', 'in', 'do'] },
      { id: 'l8-5', type: 'typing', ru: 'Она очень занята сегодня.', vi: 'Hôm nay cô ấy rất bận.', en: 'She is very busy today', alt: ["She's very busy today"] },
      { id: 'l8-6', type: 'tiles', ru: 'Они мои лучшие друзья.', vi: 'Họ là những người bạn thân nhất của tôi.', en: 'They are my best friends', alt: ["They're my best friends"], distractors: ['is', 'am', 'a'] },
      { id: 'l8-7', type: 'typing', ru: 'Этот урок очень полезный.', vi: 'Bài học này rất hữu ích.', en: 'This lesson is very useful' },
      { id: 'l8-8', type: 'typing', ru: 'Я уверен в этом.', vi: 'Tôi chắc chắn về điều đó.', en: 'I am sure about it', alt: ["I'm sure about it", 'I am sure about this', "I'm sure about this"] }
    ]
  },
  {
    id: 'l9-tobe-neg-q',
    number: 9,
    unit: 'unit-2',
    title: { ru: 'to be: Отрицания и Вопросы', vi: 'to be: Phủ định & Câu hỏi' },
    subtitle: { ru: 'Самостоятельный глагол — без do/does!', vi: 'Tự phủ định và tự đặt câu hỏi — KHÔNG dùng do/does!' },
    icon: '🔄',
    isBoss: false,
    xpReward: 50,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 2', vi: 'Langmaster & Elight + Murphy Unit 2' },
    theory: {
      summary: {
        ru: 'Глагол to be — самостоятельный! Ему НЕ нужны do/does. Для отрицания добавь not, для вопроса вынеси am/is/are вперёд.',
        vi: 'Động từ to be rất «mạnh»: KHÔNG cần mượn do/does. Phủ định chỉ cần thêm not, câu hỏi chỉ cần đảo am/is/are lên đầu!'
      },
      formula: "- am not / isn't / aren't   |   ? Am / Is / Are + Subject ...?",
      rules: {
        ru: [
          "Отрицания: I'm not tired. He isn't at home. They aren't ready.",
          'Вопросы: Are you busy? Is it expensive? Where are you from?',
          "НИКОГДА не говори «Do you ready?» или «I don't tired»!"
        ],
        vi: [
          "Phủ định: I'm not tired. He isn't at home. They aren't ready.",
          'Câu hỏi: Are you busy? Is it expensive? Where are you from?',
          "KHÔNG BAO GIỜ nói «Do you ready?» hay «I don't tired»!"
        ]
      },
      examples: [
        { en: 'I am not tired.', ru: 'Я не устал.', vi: 'Tôi không mệt.' },
        { en: 'Is it difficult?', ru: 'Это сложно?', vi: 'Nó có khó không?' },
        { en: 'Why are you late?', ru: 'Почему ты опоздал?', vi: 'Tại sao bạn đến muộn?' }
      ]
    },
    exercises: [
      { id: 'l9-1', type: 'tiles', ru: 'Ты занят сейчас?', vi: 'Bây giờ bạn có bận không?', en: 'Are you busy now?', distractors: ['Do', 'Is', 'Am'] },
      { id: 'l9-2', type: 'choice', ru: 'Как правильно сказать «Он не дома»?', vi: 'Nói «Anh ấy không ở nhà» thế nào cho đúng?', en: "He isn't at home", options: ["He doesn't at home", 'He not at home', "He isn't at home", "He aren't at home"] },
      { id: 'l9-3', type: 'tiles', ru: 'Это не проблема.', vi: 'Đó không phải là vấn đề.', en: "It isn't a problem", alt: ['It is not a problem', "It's not a problem"], distractors: ["doesn't", "aren't", 'an'] },
      { id: 'l9-4', type: 'listen', ru: 'Откуда ты родом?', vi: 'Bạn đến từ đâu?', en: 'Where are you from?', distractors: ['do', 'is', 'in'] },
      { id: 'l9-5', type: 'typing', ru: 'Я не уверен.', vi: 'Tôi không chắc lắm.', en: "I'm not sure", alt: ['I am not sure'] },
      { id: 'l9-6', type: 'tiles', ru: 'Это слишком дорого?', vi: 'Nó có quá đắt không?', en: 'Is it too expensive?', distractors: ['Does', 'Are', 'very'] },
      { id: 'l9-7', type: 'typing', ru: 'Они не готовы к тесту.', vi: 'Họ chưa sẵn sàng cho bài kiểm tra.', en: "They aren't ready for the test", alt: ['They are not ready for the test'] },
      { id: 'l9-8', type: 'typing', ru: 'Почему ты такой счастливый?', vi: 'Tại sao bạn vui thế?', en: 'Why are you so happy?' }
    ]
  },
  {
    id: 'l10-do-vs-be',
    number: 10,
    unit: 'unit-2',
    title: { ru: 'Ловушка: Do/Does vs Am/Is/Are', vi: 'Bẫy kinh điển: Do/Does hay Am/Is/Are?' },
    subtitle: { ru: 'Учимся безошибочно различать действие и состояние', vi: 'Phân biệt chính xác hành động và trạng thái' },
    icon: '⚔️',
    isBoss: false,
    xpReward: 60,
    playlistHint: { ru: 'Оранжевый плейлист + Murphy Unit 8', vi: 'Langmaster & Elight + Murphy Unit 8' },
    theory: {
      summary: {
        ru: 'Задай себе один вопрос: есть ли в предложении глагол ДЕЙСТВИЯ? Если да — do/does. Если описание/место — am/is/are.',
        vi: 'Hãy tự hỏi 1 câu duy nhất: trong câu có ĐỘNG TỪ HÀNH ĐỘNG không? Có → do/does. Không (chỉ tính từ/nơi chốn) → am/is/are.'
      },
      formula: 'Action verb (work, agree) → DO / DOES   |   State (happy, afraid, here) → AM / IS / ARE',
      rules: {
        ru: [
          'Ты работаешь? (действие) → Do you work?',
          'Ты на работе? (место) → Are you at work?',
          'agree (соглашаться) — глагол действия: Do you agree? А afraid (бояться) — прилагательное: Are you afraid?'
        ],
        vi: [
          'Bạn có đi làm không? (hành động) → Do you work?',
          'Bạn đang ở chỗ làm à? (vị trí) → Are you at work?',
          'Lưu ý từ «agree» là động từ (Do you agree?), còn «afraid / interested» là tính từ (Are you afraid?).'
        ]
      },
      examples: [
        { en: 'Do you live here? vs Are you here?', ru: 'Ты живёшь здесь? vs Ты здесь?', vi: 'Bạn sống ở đây à? vs Bạn đang ở đây à?' },
        { en: "He doesn't work vs He isn't at work.", ru: 'Он не работает vs Он не на работе.', vi: 'Anh ấy không đi làm vs Anh ấy không ở chỗ làm.' }
      ]
    },
    exercises: [
      { id: 'l10-1', type: 'choice', ru: 'Выбери правильный вопрос: «Ты согласен со мной?» (agree — глагол)', en: 'Do you agree with me?', vi: 'Chọn câu hỏi đúng: «Bạn có đồng ý với tôi không?» (agree là động từ)', options: ['Are you agree with me?', 'Do you agree with me?', 'Is you agree with me?', 'Does you agree with me?'] },
      { id: 'l10-2', type: 'choice', ru: 'Выбери правильный вопрос: «Ты голоден?» (hungry — прилагательное)', en: 'Are you hungry?', vi: 'Chọn câu hỏi đúng: «Bạn có đói không?» (hungry là tính từ)', options: ['Do you hungry?', 'Does you hungry?', 'Are you hungry?', 'Is you hungry?'] },
      { id: 'l10-3', type: 'tiles', ru: 'Она не боится ошибок.', vi: 'Cô ấy không sợ mắc lỗi.', en: "She isn't afraid of mistakes", alt: ['She is not afraid of mistakes'], distractors: ["doesn't", "don't", 'from'] },
      { id: 'l10-4', type: 'typing', ru: 'Ты работаешь сегодня?', vi: 'Hôm nay bạn có đi làm không?', en: 'Do you work today?' },
      { id: 'l10-5', type: 'typing', ru: 'Ты на работе сегодня?', vi: 'Hôm nay bạn có ở chỗ làm không?', en: 'Are you at work today?' },
      { id: 'l10-6', type: 'listen', ru: 'Он не заинтересован в этом.', vi: 'Anh ấy không hứng thú với điều đó.', en: "He isn't interested in it", alt: ['He is not interested in it', "He's not interested in it"], distractors: ["doesn't", 'at', 'interesting'] },
      { id: 'l10-7', type: 'typing', ru: 'Я не согласен с этим.', vi: 'Tôi không đồng ý với điều đó.', en: "I don't agree with it", alt: ["I don't agree with this", 'I do not agree with it'] },
      { id: 'l10-8', type: 'typing', ru: 'Твой друг говорит по-английски?', vi: 'Bạn của bạn có nói tiếng Anh không?', en: 'Does your friend speak English?' }
    ]
  }
];
