// Interactive Bilingual Mini-Stories (tap any word for instant RU/VI translation + audio!)
// Plus Phonetics Minimal Pairs tailored for Russian & Vietnamese speakers

export const STORIES = [
  {
    id: 'story-coffee',
    level: 'A1',
    color: '#E11D48',
    title: { ru: 'Утренний кофе в новом городе', vi: 'Ly cà phê sáng ở thành phố mới' },
    subtitle: { ru: 'Короткая история о встрече в уютном кафе', vi: 'Câu chuyện ngắn về buổi gặp gỡ ở quán cà phê' },
    vocab: {
      morning: { ru: 'утро', vi: 'buổi sáng' },
      sunny: { ru: 'солнечный', vi: 'có nắng' },
      cozy: { ru: 'уютный', vi: 'ấm cúng' },
      near: { ru: 'рядом с', vi: 'gần' },
      smiles: { ru: 'улыбается', vi: 'mỉm cười' },
      orders: { ru: 'заказывает', vi: 'gọi món' },
      iced: { ru: 'со льдом', vi: 'có đá' },
      delicious: { ru: 'вкусный', vi: 'ngon tuyệt' },
      practice: { ru: 'практиковать', vi: 'luyện tập' },
      together: { ru: 'вместе', vi: 'cùng nhau' },
      every: { ru: 'каждый', vi: 'mỗi' },
      happy: { ru: 'счастливый', vi: 'hạnh phúc, vui' }
    },
    paragraphs: [
      {
        en: 'It is a sunny morning. Alex and Miu meet at a cozy cafe near the park.',
        ru: 'Солнечное утро. Алекс и Миу встречаются в уютном кафе рядом с парком.',
        vi: 'Một buổi sáng đầy nắng. Alex và Miu gặp nhau tại một quán cà phê ấm cúng gần công viên.'
      },
      {
        en: 'Miu smiles and orders iced coffee. Alex wants green tea and a warm croissant.',
        ru: 'Миу улыбается и заказывает кофе со льдом. Алекс хочет зелёный чай и тёплый круассан.',
        vi: 'Miu mỉm cười và gọi cà phê đá. Alex muốn trà xanh và một chiếc bánh sừng bò nóng.'
      },
      {
        en: 'The coffee is delicious! They practice English together every morning and feel very happy.',
        ru: 'Кофе восхитительный! Они практикуют английский вместе каждое утро и чувствуют себя очень счастливыми.',
        vi: 'Cà phê rất ngon! Họ luyện tiếng Anh cùng nhau mỗi sáng và cảm thấy rất hạnh phúc.'
      }
    ],
    quiz: {
      q: { ru: 'Что заказала Miu в кафе?', vi: 'Miu đã gọi đồ uống gì ở quán?' },
      options: ['Iced coffee', 'Green tea', 'Orange juice', 'Hot milk'],
      answer: 'Iced coffee'
    }
  },
  {
    id: 'story-airport',
    level: 'A2',
    color: '#2563EB',
    title: { ru: 'Приключение в аэропорту', vi: 'Chuyến đi ở sân bay' },
    subtitle: { ru: 'Полезные фразы для путешествий в Past Simple', vi: 'Mẫu câu du lịch thực tế với Quá khứ đơn' },
    vocab: {
      arrived: { ru: 'прибыли, приехали', vi: 'đã đến nơi' },
      early: { ru: 'рано', vi: 'sớm' },
      airport: { ru: 'аэропорт', vi: 'sân bay' },
      gate: { ru: 'выход на посадку', vi: 'cửa ra máy bay' },
      passport: { ru: 'паспорт', vi: 'hộ chiếu' },
      checked: { ru: 'проверил', vi: 'đã kiểm tra' },
      backpack: { ru: 'рюкзак', vi: 'ba lô' },
      laughed: { ru: 'рассмеялась', vi: 'đã bật cười' },
      flight: { ru: 'рейс, перелёт', vi: 'chuyến bay' },
      comfortable: { ru: 'комфортный', vi: 'thoải mái' },
      excited: { ru: 'взволнованный, в предвкушении', vi: 'háo hức' }
    },
    paragraphs: [
      {
        en: 'Yesterday we arrived at the airport very early. We needed to find our gate.',
        ru: 'Вчера мы приехали в аэропорт очень рано. Нам нужно было найти наш выход на посадку.',
        vi: 'Hôm qua chúng tôi đã đến sân bay rất sớm. Chúng tôi cần tìm cửa ra máy bay.'
      },
      {
        en: 'Suddenly, Alex could not find his passport! He checked his backpack twice, and Miu laughed because it was in his hand.',
        ru: 'Внезапно Алекс не смог найти паспорт! Он дважды проверил рюкзак, а Миу рассмеялась, потому что паспорт был у него в руке.',
        vi: 'Đột nhiên Alex không tìm thấy hộ chiếu! Anh ấy kiểm tra ba lô hai lần, còn Miu bật cười vì nó đang ở ngay trên tay anh.'
      },
      {
        en: 'The flight was very comfortable. We were so excited to explore a new city together!',
        ru: 'Перелёт был очень комфортным. Мы были так рады исследовать новый город вместе!',
        vi: 'Chuyến bay rất thoải mái. Chúng tôi vô cùng háo hức được khám phá một thành phố mới cùng nhau!'
      }
    ],
    quiz: {
      q: { ru: 'Где на самом деле был паспорт Алекса?', vi: 'Thực ra hộ chiếu của Alex ở đâu?' },
      options: ['In his hand', 'In his backpack', 'At home', 'At the cafe'],
      answer: 'In his hand'
    }
  },
  {
    id: 'story-dinner',
    level: 'A2',
    color: '#0D9488',
    title: { ru: 'Готовим ужин дома', vi: 'Nấu bữa tối cùng nhau' },
    subtitle: { ru: 'Present Continuous и планы на вечер', vi: 'Hiện tại tiếp diễn & kế hoạch buổi tối' },
    vocab: {
      evening: { ru: 'вечер', vi: 'buổi tối' },
      kitchen: { ru: 'кухня', vi: 'nhà bếp' },
      cooking: { ru: 'готовит', vi: 'đang nấu' },
      fresh: { ru: 'свежий', vi: 'tươi ngon' },
      vegetables: { ru: 'овощи', vi: 'rau củ' },
      listening: { ru: 'слушают', vi: 'đang nghe' },
      music: { ru: 'музыка', vi: 'âm nhạc' },
      helping: { ru: 'помогает', vi: 'đang giúp' },
      smells: { ru: 'пахнет', vi: 'có mùi thơm' },
      amazing: { ru: 'потрясающий', vi: 'tuyệt vời' },
      watch: { ru: 'смотреть', vi: 'xem' },
      movie: { ru: 'фильм', vi: 'bộ phim' }
    },
    paragraphs: [
      {
        en: 'It is Friday evening. Right now Miu is cooking soup with fresh vegetables in the kitchen.',
        ru: 'Пятничный вечер. Прямо сейчас Миу готовит суп со свежими овощами на кухне.',
        vi: 'Bây giờ là tối thứ Sáu. Ngay lúc này Miu đang nấu súp với rau củ tươi trong bếp.'
      },
      {
        en: 'Alex is helping her and they are listening to calm music. Everything smells amazing!',
        ru: 'Алекс помогает ей, и они слушают спокойную музыку. Всё пахнет потрясающе!',
        vi: 'Alex đang giúp cô ấy và họ đang nghe nhạc nhẹ. Mọi thứ thơm phức!'
      },
      {
        en: 'After dinner, they are going to watch an English movie with subtitles.',
        ru: 'После ужина они собираются посмотреть фильм на английском с субтитрами.',
        vi: 'Sau bữa tối, họ dự định sẽ xem một bộ phim tiếng Anh có phụ đề.'
      }
    ],
    quiz: {
      q: { ru: 'Что они собираются делать после ужина?', vi: 'Họ dự định làm gì sau bữa tối?' },
      options: ['Watch an English movie', 'Go to the airport', 'Buy a car', 'Work in the office'],
      answer: 'Watch an English movie'
    }
  }
];

export const PHONETICS_PAIRS = [
  {
    a: 'ship', b: 'sheep',
    ipaA: '/ʃɪp/', ipaB: '/ʃiːp/',
    ruA: 'корабль', ruB: 'овца',
    viA: 'con tàu', viB: 'con cừu',
    tip: { ru: 'В ship звук [ɪ] короткий и расслабленный; в sheep — долгий [iː] с улыбкой.', vi: '«ship» âm /ɪ/ ngắn gọn; «sheep» kéo dài âm /iː/ như đang mỉm cười.' }
  },
  {
    a: 'live', b: 'leave',
    ipaA: '/lɪv/', ipaB: '/liːv/',
    ruA: 'жить', ruB: 'уходить, уезжать',
    viA: 'sống', viB: 'rời đi',
    tip: { ru: 'I live here (краткий i) vs I leave now (долгий ee).', vi: 'I live here (âm ngắn) khác hẳn I leave now (âm dài).' }
  },
  {
    a: 'think', b: 'sink',
    ipaA: '/θɪŋk/', ipaB: '/sɪŋk/',
    ruA: 'думать', ruB: 'раковина / тонуть',
    viA: 'suy nghĩ', viB: 'bồn rửa / chìm',
    tip: { ru: 'Для «th» кончик языка слегка касается верхних зубов — не заменяй его на русское «с»!', vi: 'Với âm «th», đặt nhẹ đầu lưỡi giữa hai hàm răng và thổi hơi ra.' }
  },
  {
    a: 'light', b: 'right',
    ipaA: '/laɪt/', ipaB: '/raɪt/',
    ruA: 'свет / лёгкий', ruB: 'правый / верный',
    viA: 'ánh sáng / nhẹ', viB: 'bên phải / đúng',
    tip: { ru: 'Для R язык загибается назад и НЕ касается нёба (без русского раската).', vi: 'Phân biệt rõ /l/ (lưỡi chạm lợi trên) và /r/ (cuộn lưỡi vào trong).' }
  },
  {
    a: 'work', b: 'walk',
    ipaA: '/wɜːrk/', ipaB: '/wɔːk/',
    ruA: 'работать', ruB: 'гулять, идти пешком',
    viA: 'làm việc', viB: 'đi bộ',
    tip: { ru: 'work звучит ближе к «вёрк», а walk — с открытым «о» («вок»).', vi: '«work» đọc gần âm ơ-r; «walk» mở miệng âm o dài và không đọc chữ l.' }
  },
  {
    a: 'three', b: 'tree',
    ipaA: '/θriː/', ipaB: '/triː/',
    ruA: 'три', ruB: 'дерево',
    viA: 'số 3', viB: 'cái cây',
    tip: { ru: 'Межзубное th в three отличает число 3 от дерева (tree).', vi: 'Âm /θ/ ở đầu từ «three» giúp phân biệt rõ với «tree» (cái cây).' }
  },
  {
    a: 'bad', b: 'bed',
    ipaA: '/bæd/', ipaB: '/bed/',
    ruA: 'плохой', ruB: 'кровать',
    viA: 'tệ, xấu', viB: 'cái giường',
    tip: { ru: 'В bad широко открывай рот на [æ], а в bed — обычный узкий звук [e].', vi: '«bad» mở rộng miệng âm /æ/; «bed» đọc gọn như âm e.' }
  },
  {
    a: 'works', b: 'work',
    ipaA: '/wɜːrks/', ipaB: '/wɜːrk/',
    ruA: 'работает (he/she)', ruB: 'работать',
    viA: 'làm việc (ngôi 3)', viB: 'làm việc',
    tip: { ru: 'Слушай чёткое шипящее окончание -s в конце слова!', vi: 'Nghe thật kỹ âm đuôi /s/ ở cuối từ — người Việt rất hay bỏ sót âm này!' }
  }
];
